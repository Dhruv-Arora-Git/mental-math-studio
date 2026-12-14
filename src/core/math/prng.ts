/**
 * High-performance deterministic Pseudo-Random Number Generator (Mulberry32).
 * Enables reproducible test sequences and consistent sampling.
 */
export function createMulberry32(seed: number = Date.now()) {
  let s = seed >>> 0;
  return function next(): number {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type PRNG = () => number;

export const defaultPRNG: PRNG = Math.random;

/**
 * Returns a random integer in [min, max] inclusive.
 */
export function randomInt(min: number, max: number, prng: PRNG = defaultPRNG): number {
  const low = Math.ceil(min);
  const high = Math.floor(max);
  if (low > high) return low;
  return Math.floor(prng() * (high - low + 1)) + low;
}

/**
 * Returns a random element from an array.
 */
export function randomChoice<T>(arr: readonly T[], prng: PRNG = defaultPRNG): T {
  if (arr.length === 0) {
    throw new Error('Cannot pick choice from empty array');
  }
  const idx = Math.floor(prng() * arr.length);
  return arr[idx];
}

/**
 * In-place Fisher-Yates shuffle returning a newly shuffled array copy.
 * Guarantees uniform permutation without bias.
 */
export function shuffle<T>(arr: readonly T[], prng: PRNG = defaultPRNG): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}
