/** Copy of a list in random order. */
export function shuffled<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Random order of 0..length-1 that is never already the solution. */
export function shuffledOrder(length: number, random: () => number = Math.random): number[] {
  const order = shuffled(Array.from({ length }, (_, i) => i), random);
  if (length > 1 && order.every((value, i) => value === i)) order.push(order.shift()!);
  return order;
}
