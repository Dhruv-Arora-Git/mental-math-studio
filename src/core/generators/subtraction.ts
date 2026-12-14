import { Question, SubtractionConfig } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomInt } from '../math/prng';

function generateNumberWithDigits(numDigits: number, prng: PRNG): number {
  if (numDigits <= 1) return randomInt(1, 9, prng);
  const min = Math.pow(10, numDigits - 1);
  const max = Math.pow(10, numDigits) - 1;
  return randomInt(min, max, prng);
}

/**
 * Generates (a, b) with digitsA >= digitsB where lower digit positions force borrowing (a_i < b_i),
 * while the leading digit ensures a > b when allowNegative is false.
 */
function generateBorrowingHeavyPair(
  digitsA: number,
  digitsB: number,
  allowNegative: boolean,
  prng: PRNG
): [number, number] {
  const effectiveA = !allowNegative && digitsA < digitsB ? digitsB : digitsA;
  const effectiveB = !allowNegative && digitsA < digitsB ? digitsA : digitsB;

  if (effectiveA === 1 && effectiveB === 1) {
    const b = randomInt(1, 9, prng);
    const a = allowNegative ? randomInt(1, 9, prng) : randomInt(b, 9, prng);
    return [a, b];
  }

  let strA = '';
  let strB = '';

  for (let i = 0; i < effectiveA; i++) {
    const hasB = i < effectiveB;
    const isLeadingA = i === effectiveA - 1;
    const isLeadingB = i === effectiveB - 1;

    if (isLeadingA && hasB && effectiveA === effectiveB) {
      // Equal digit lengths: ensure leading digit of A > B for positive-only (or random if negative allowed)
      if (!allowNegative) {
        const dB = randomInt(1, 7, prng);
        const dA = randomInt(dB + 1, 9, prng);
        strA = dA.toString() + strA;
        strB = dB.toString() + strB;
      } else {
        const dA = randomInt(1, 9, prng);
        const dB = randomInt(1, 9, prng);
        strA = dA.toString() + strA;
        strB = dB.toString() + strB;
      }
    } else if (hasB) {
      // Force borrowing at lower positions: dA < dB
      const minA = isLeadingA ? 1 : 0;
      const dA = randomInt(minA, 4, prng);
      const minB = Math.max(dA + 1, isLeadingB ? 1 : 0);
      const dB = randomInt(minB, 9, prng);
      strA = dA.toString() + strA;
      strB = dB.toString() + strB;
    } else {
      // A has more digits than B
      const dA = randomInt(isLeadingA ? 1 : 0, 9, prng);
      strA = dA.toString() + strA;
    }
  }

  const valA = parseInt(strA, 10) || generateNumberWithDigits(effectiveA, prng);
  const valB = parseInt(strB, 10) || generateNumberWithDigits(effectiveB, prng);
  return [valA, valB];
}

/**
 * Generates (a, b) with zero borrowing (a_i >= b_i at every position).
 */
function generateCleanSubtractionPair(digitsA: number, digitsB: number, prng: PRNG): [number, number] {
  const effectiveA = Math.max(digitsA, digitsB);
  const effectiveB = Math.min(digitsA, digitsB);
  let strA = '';
  let strB = '';

  for (let i = 0; i < effectiveA; i++) {
    const hasB = i < effectiveB;
    const isLeadingA = i === effectiveA - 1;
    const isLeadingB = i === effectiveB - 1;

    if (hasB) {
      const minB = isLeadingB ? 1 : 0;
      const dB = randomInt(minB, 8, prng);
      const dA = randomInt(Math.max(dB, isLeadingA ? 1 : 0), 9, prng);
      strA = dA.toString() + strA;
      strB = dB.toString() + strB;
    } else {
      const dA = randomInt(isLeadingA ? 1 : 0, 9, prng);
      strA = dA.toString() + strA;
    }
  }

  return [
    parseInt(strA, 10) || generateNumberWithDigits(effectiveA, prng),
    parseInt(strB, 10) || generateNumberWithDigits(effectiveB, prng),
  ];
}

export const SubtractionGenerator: IQuestionGenerator<SubtractionConfig> = {
  categoryId: 'subtraction',
  name: 'Subtraction',
  description: 'Subtraction with borrow-intensity control and positive-only enforcement.',
  defaultConfig: {
    minuendDigits: 2,
    subtrahendDigits: 2,
    allowNegative: false,
    borrowFilter: 'standard',
  },
  generate(config: SubtractionConfig, prng: PRNG = defaultPRNG): Question {
    const dMinuend = Math.max(1, Math.min(5, config.minuendDigits || 2));
    const dSubtrahend = Math.max(1, Math.min(5, config.subtrahendDigits || 2));

    let a: number;
    let b: number;

    if (config.borrowFilter === 'borrowing_heavy') {
      [a, b] = generateBorrowingHeavyPair(dMinuend, dSubtrahend, config.allowNegative, prng);
    } else if (config.borrowFilter === 'clean') {
      [a, b] = generateCleanSubtractionPair(dMinuend, dSubtrahend, prng);
    } else {
      a = generateNumberWithDigits(dMinuend, prng);
      b = generateNumberWithDigits(dSubtrahend, prng);
    }

    // Positive results guarantee
    if (!config.allowNegative && a < b) {
      const temp = a;
      a = b;
      b = temp;
    }

    const diff = a - b;
    const id = `sub_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    return {
      id,
      categoryId: 'subtraction',
      subType: 'sub_standard',
      displayKaTeX: `${a} - ${b}`,
      plainTextPrompt: `${a} - ${b} = ?`,
      expectedAnswer: diff.toString(),
      numericAnswer: diff,
      acceptableAnswers: [diff.toString()],
      format: 'integer',
      metadata: {
        operands: [a, b],
        operator: '-',
        tag: `sub-${dMinuend}d-${dSubtrahend}d`,
        details: `${a} - ${b} = ${diff}`,
      },
    };
  },
};
