import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rejectUnauthorized } from './requireAdmin';

const secrets: Record<string, string> = {
  SUPABASE_URL: 'https://db.test',
  SUPABASE_ANON_KEY: 'anon',
  SUPABASE_SERVICE_ROLE_KEY: 'service',
  CRON_SECRET: 'cron',
};
const cors = { 'Access-Control-Allow-Origin': '*' };

const statusFor = async (headers: Record<string, string>, env = secrets) => {
  const req = new Request('https://fn.test', { method: 'POST', headers });
  return (await rejectUnauthorized(req, cors, { get: (n) => env[n] }))?.status ?? 'allowed';
};
const roleCheck = (status: number, body: unknown) => {
  const mock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', mock);
  return mock;
};

describe('rejectUnauthorized', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('allows service role and cron secret without a database call', async () => {
    const db = roleCheck(200, null);
    expect(await statusFor({ Authorization: 'Bearer service' })).toBe('allowed');
    expect(await statusFor({ 'x-cron-secret': 'cron' })).toBe('allowed');
    expect(db).not.toHaveBeenCalled();
  });

  it('allows a signed-in admin, checked with their own token', async () => {
    const db = roleCheck(200, 'admin');
    expect(await statusFor({ Authorization: 'Bearer admin-jwt' })).toBe('allowed');
    expect(db).toHaveBeenCalledWith(
      'https://db.test/rest/v1/rpc/get_current_user_role',
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer admin-jwt' }) }),
    );
  });

  it('rejects missing, public, ordinary and invalid credentials', async () => {
    roleCheck(200, null);
    expect(await statusFor({})).toBe(401);
    expect(await statusFor({ Authorization: 'Bearer anon' })).toBe(403);
    expect(await statusFor({ 'x-cron-secret': 'wrong' })).toBe(401);
    roleCheck(200, 'user');
    expect(await statusFor({ Authorization: 'Bearer user-jwt' })).toBe(403);
    roleCheck(401, { message: 'JWT expired' });
    expect(await statusFor({ Authorization: 'Bearer old' })).toBe(401);
  });

  it('stays closed when secrets are unset or the role check fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const env = { SUPABASE_URL: 'https://db.test' };
    expect(await statusFor({ 'x-cron-secret': '' }, env)).toBe(401);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await statusFor({ Authorization: 'Bearer undefined' }, env)).toBe(403);
  });
});

describe('edge functions', () => {
  // Deliberately open to visitors, or without AI costs and database writes.
  const open = ['chat-assistant', 'search-unsplash-images', 'sitemap'];
  const root = join(__dirname, '..');
  const sources = readdirSync(root)
    .map((name) => ({ name, file: join(root, name, 'index.ts') }))
    .filter(({ name, file }) => !open.includes(name) && existsSync(file))
    .map(({ name, file }) => [name, readFileSync(file, 'utf8')] as const);

  it.each(sources)('%s checks the caller', (_name, source) => {
    expect(source).toContain('await rejectUnauthorized(req, corsHeaders)');
  });

  it.each(sources)('%s does not start the interactive step with the public key', (_name, source) => {
    expect(source).not.toMatch(/startInteractiveStep\([^)]*ANON/);
  });
});
