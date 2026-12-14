import { AdditionConfig, Question } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomInt } from '../math/prng';

function generateNumberWithDigits(numDigits: number, prng: PRNG): number {
  if (numDigits <= 1) return randomInt(1, 9, prng);
  const min = Math.pow(10, numDigits - 1);
  const max = Math.pow(10, numDigits) - 1;
  return randomInt(min, max, prng);
}

/**
 * Generates a pair of numbers (a, b) with digitsA and digitsB digits where
 * overlapping place values are forced to sum >= 10 (carry-heavy).
 * Note: index i=0 is the ones place (least significant digit).
 */
function generateCarryHeavyPair(digitsA: number, digitsB: number, prng: PRNG): [number, number] {
  const maxDigits = Math.max(digitsA, digitsB);
  let strA = '';
  let strB = '';

  for (let i = 0; i < maxDigits; i++) {
    const hasA = i < digitsA;
    const hasB = i < digitsB;
    const isLeadingA = i === digitsA - 1;
    const isLeadingB = i === digitsB - 1;

    if (hasA && hasB) {
      const minA = isLeadingA ? 5 : 3;
      const dA = randomInt(minA, 9, prng);
      const minB = Math.max(isLeadingB ? 1 : 0, 10 - dA);
      const dB = randomInt(Math.min(minB, 9), 9, prng);
      strA = dA.toString() + strA;
      strB = dB.toString() + strB;
    } else if (hasA) {
      const dA = randomInt(isLeadingA ? 5 : 4, 9, prng);
      strA = dA.toString() + strA;
    } else if (hasB) {
      const dB = randomInt(isLeadingB ? 5 : 4, 9, prng);
      strB = dB.toString() + strB;
    }
  }

  const valA = parseInt(strA, 10) || generateNumberWithDigits(digitsA, prng);
  const valB = parseInt(strB, 10) || generateNumberWithDigits(digitsB, prng);
  return [valA, valB];
}

/**
 * Generates operands with minimal/zero carries at each place value.
 */
function generateLowCarryOperands(digitLengths: number[], prng: PRNG): number[] {
  const maxDigits = Math.max(...digitLengths);
  const digitStrings: string[] = Array(digitLengths.length).fill('');

  for (let pos = 0; pos < maxDigits; pos++) {
    let remainingBudget = 9;
    // Count how many operands actually participate at this place value
    const activeIndices: number[] = [];
    for (let idx = 0; idx < digitLengths.length; idx++) {
      if (pos < digitLengths[idx]) {
        activeIndices.push(idx);
      }
    }

    for (let k = 0; k < activeIndices.length; k++) {
      const idx = activeIndices[k];
      const isLeading = pos === digitLengths[idx] - 1;
      const minDigit = isLeading ? 1 : 0;
      const remainingOperandsAfter = activeIndices.length - 1 - k;
      // Reserve at least 1 for any remaining leading digits
      let reserve = 0;
      for (let r = k + 1; r < activeIndices.length; r++) {
        if (pos === digitLengths[activeIndices[r]] - 1) reserve += 1;
      }
      const maxDigit = Math.max(minDigit, Math.min(9, remainingBudget - reserve));
      const d = remainingOperandsAfter === 0
        ? randomInt(minDigit, maxDigit, prng)
        : randomInt(minDigit, Math.max(minDigit, Math.min(maxDigit, Math.floor(remainingBudget / (remainingOperandsAfter + 1)) + 1)), prng);

      remainingBudget = Math.max(0, remainingBudget - d);
      digitStrings[idx] = d.toString() + digitStrings[idx];
    }
  }

  return digitStrings.map((s, idx) => parseInt(s, 10) || generateNumberWithDigits(digitLengths[idx], prng));
}

export const AdditionGenerator: IQuestionGenerator<AdditionConfig> = {
  categoryId: 'addition',
  name: 'Addition',
  description: 'Customizable multi-operand addition drills with carry intensity controls.',
  defaultConfig: {
    numOperands: 2,
    digitLengths: [2, 2], // Double + Double
    carryFilter: 'standard',
  },
  generate(config: AdditionConfig, prng: PRNG = defaultPRNG): Question {
    const numOperands = Math.max(2, Math.min(5, config.numOperands || 2));
    const rawLengths = config.digitLengths || [2, 2];
    const resolvedLengths: number[] = [];
    for (let i = 0; i < numOperands; i++) {
      const d = rawLengths[i] !== undefined ? rawLengths[i] : (rawLengths[rawLengths.length - 1] || 2);
      resolvedLengths.push(Math.max(1, Math.min(6, d)));
    }

    let operands: number[] = [];

    if (config.carryFilter === 'carry_heavy') {
      if (numOperands === 2) {
        const [a, b] = generateCarryHeavyPair(resolvedLengths[0], resolvedLengths[1], prng);
        operands = [a, b];
      } else {
        const [a, b] = generateCarryHeavyPair(resolvedLengths[0], resolvedLengths[1], prng);
        operands.push(a, b);
        for (let i = 2; i < numOperands; i++) {
          operands.push(generateNumberWithDigits(resolvedLengths[i], prng));
        }
      }
    } else if (config.carryFilter === 'low_carry') {
      operands = generateLowCarryOperands(resolvedLengths, prng);
    } else {
      for (let i = 0; i < numOperands; i++) {
        operands.push(generateNumberWithDigits(resolvedLengths[i], prng));
      }
    }

    const sum = operands.reduce((acc, curr) => acc + curr, 0);
    const displayKaTeX = operands.join(' + ');
    const plainTextPrompt = operands.join(' + ') + ' = ?';
    const id = `add_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    return {
      id,
      categoryId: 'addition',
      subType: `add_${numOperands}_operands`,
      displayKaTeX,
      plainTextPrompt,
      expectedAnswer: sum.toString(),
      numericAnswer: sum,
      acceptableAnswers: [sum.toString()],
      format: 'integer',
      metadata: {
        operands,
        operator: '+',
        tag: `add-${operands.length}`,
        details: `${operands.join(' + ')} = ${sum}`,
      },
    };
  },
};
