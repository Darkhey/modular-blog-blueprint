import type { StoryMeter } from '../../supabase/functions/_shared/playModules';

/** Money may go below zero (overdrawn); points and percentages stay within 0–100. */
export function applyEffects(
  meters: StoryMeter[],
  values: Record<string, number>,
  effects: Record<string, number>,
): Record<string, number> {
  return Object.fromEntries(
    meters.map((m) => {
      const value = values[m.id] + (effects[m.id] ?? 0);
      return [m.id, m.unit === '€' ? value : Math.max(0, Math.min(100, value))];
    }),
  );
}

export const meterText = (meter: StoryMeter, value: number) =>
  `${Math.round(value).toLocaleString('de-DE')}${meter.unit === 'Punkte' ? '' : ` ${meter.unit}`}`;
