/**
 * Integer-safe mathematical utilities using native BigInt.
 * Protects against 64-bit IEEE 754 precision loss (> 2^53 - 1).
 */

export function toBigInt(val: number | string | bigint): bigint {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'number') return BigInt(Math.trunc(val));
  return BigInt(val.trim());
}

/**
 * Calculates base^exp using BigInt exponentiation.
 */
export function bigIntPow(base: bigint, exp: bigint): bigint {
  if (exp < 0n) throw new Error('Negative exponents not supported in integer powers');
  if (exp === 0n) return 1n;
  let res = 1n;
  let b = base;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res *= b;
    b *= b;
    e >>= 1n;
  }
  return res;
}

/**
 * Integer square root of a non-negative BigInt using Newton-Raphson.
 */
export function bigIntSqrt(n: bigint): bigint {
  if (n < 0n) throw new Error('Square root of negative number');
  if (n === 0n) return 0n;
  let x0 = n / 2n;
  if (x0 === 0n) return 1n;
  let x1 = (x0 + n / x0) / 2n;
  while (x1 < x0) {
    x0 = x1;
    x1 = (x0 + n / x0) / 2n;
  }
  return x0;
}

/**
 * Checks if a BigInt is a perfect square.
 */
export function isPerfectSquareBigInt(n: bigint): boolean {
  if (n < 0n) return false;
  const root = bigIntSqrt(n);
  return root * root === n;
}

/**
 * Integer cube root of a non-negative BigInt using binary search.
 */
export function bigIntCbrt(n: bigint): bigint {
  if (n < 0n) throw new Error('Cube root of negative number not supported here');
  if (n === 0n) return 0n;
  let low = 1n;
  let high = n;
  while (low <= high) {
    const mid = (low + high) / 2n;
    const cube = mid * mid * mid;
    if (cube === n) return mid;
    if (cube < n) {
      low = mid + 1n;
    } else {
      high = mid - 1n;
    }
  }
  return high;
}
