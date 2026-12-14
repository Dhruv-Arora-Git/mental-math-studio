import { MultiplicationConfig, Question } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomInt } from '../math/prng';

function generateNumberWithDigits(numDigits: number, prng: PRNG): number {
  if (numDigits <= 1) return randomInt(2, 9, prng);
  const min = Math.pow(10, numDigits - 1);
  const max = Math.pow(10, numDigits) - 1;
  return randomInt(min, max, prng);
}

export const MultiplicationGenerator: IQuestionGenerator<MultiplicationConfig> = {
  categoryId: 'multiplication',
  name: 'Multiplication',
  description: 'Independent multi-digit multiplication drills and table focus.',
  defaultConfig: {
    preset: 'double_double',
    operand1Digits: 2,
    operand2Digits: 2,
    singleDigitMultiplierOnly: false,
  },
  generate(config: MultiplicationConfig, prng: PRNG = defaultPRNG): Question {
    let d1 = config.operand1Digits || 2;
    let d2 = config.operand2Digits || 2;

    switch (config.preset) {
      case 'single_single':
        d1 = 1;
        d2 = 1;
        break;
      case 'single_double':
        d1 = 1;
        d2 = 2;
        break;
      case 'double_double':
        d1 = 2;
        d2 = 2;
        break;
      case 'double_triple':
        d1 = 2;
        d2 = 3;
        break;
      case 'triple_triple':
        d1 = 3;
        d2 = 3;
        break;
    }

    if (config.singleDigitMultiplierOnly) {
      d2 = 1;
    }

    let a = generateNumberWithDigits(d1, prng);
    let b = config.specificMultiplier !== undefined && config.specificMultiplier > 0
      ? config.specificMultiplier
      : generateNumberWithDigits(d2, prng);

    // Optional aesthetic sort so larger number is first
    if (a < b && d1 >= d2) {
      const temp = a;
      a = b;
      b = temp;
    }

    const product = a * b;
    const id = `mul_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    return {
      id,
      categoryId: 'multiplication',
      subType: `mul_${d1}x${d2}`,
      displayKaTeX: `${a} \\times ${b}`,
      plainTextPrompt: `${a} × ${b} = ?`,
      expectedAnswer: product.toString(),
      numericAnswer: product,
      acceptableAnswers: [product.toString()],
      format: 'integer',
      metadata: {
        operands: [a, b],
        operator: '×',
        tag: `mul-${d1}x${d2}`,
        details: `${a} × ${b} = ${product}`,
      },
    };
  },
};
