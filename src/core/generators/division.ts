import { DivisionConfig, Question } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomInt } from '../math/prng';

export const DivisionGenerator: IQuestionGenerator<DivisionConfig> = {
  categoryId: 'division',
  name: 'Division',
  description: 'Clean integer division and configurable decimal precision exercises.',
  defaultConfig: {
    divisorDigits: 1,
    dividendPreset: '2_by_1',
    dividendDigits: 2,
    mode: 'exact_integer',
    decimalPrecision: 2,
  },
  generate(config: DivisionConfig, prng: PRNG = defaultPRNG): Question {
    // Determine effective divisor & dividend digit counts from preset or custom
    let divisorDigits = config.divisorDigits || 1;
    let dividendDigits = config.dividendDigits || 2;

    switch (config.dividendPreset) {
      case '2_by_1':
        dividendDigits = 2;
        divisorDigits = 1;
        break;
      case '3_by_1':
        dividendDigits = 3;
        divisorDigits = 1;
        break;
      case '3_by_2':
        dividendDigits = 3;
        divisorDigits = 2;
        break;
      case '4_by_2':
        dividendDigits = 4;
        divisorDigits = 2;
        break;
      case 'custom':
      default:
        // Ensure dividend has at least as many digits as divisor so quotient >= 2
        dividendDigits = Math.max(divisorDigits, Math.min(5, config.dividendDigits || 2));
        break;
    }

    let minDivisor = 2;
    let maxDivisor = 9;
    if (divisorDigits === 2) {
      minDivisor = 11;
      maxDivisor = 99;
    } else if (divisorDigits === 3) {
      minDivisor = 100;
      maxDivisor = 999;
    }

    const minDividend = Math.pow(10, dividendDigits - 1);
    const maxDividend = Math.pow(10, dividendDigits) - 1;

    // Pick divisor such that at least one quotient >= 2 fits within [minDividend, maxDividend]
    const effectiveMaxDivisor = Math.min(maxDivisor, Math.floor(maxDividend / 2));
    const divisor = randomInt(minDivisor, Math.max(minDivisor, effectiveMaxDivisor), prng);

    let minQuotient = Math.max(2, Math.ceil(minDividend / divisor));
    let maxQuotient = Math.max(minQuotient, Math.floor(maxDividend / divisor));

    if (minQuotient > maxQuotient) {
      minQuotient = 2;
      maxQuotient = Math.max(2, Math.floor(maxDividend / divisor));
    }

    const quotient = randomInt(minQuotient, maxQuotient, prng);
    const dividend = divisor * quotient; // Strict exact integer guarantee & divisor !== 0

    const id = `div_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    if (config.mode === 'decimal') {
      const precision = Math.max(1, Math.min(3, config.decimalPrecision || 2));
      const offset = randomInt(1, Math.max(1, divisor - 1), prng);
      const decDividend = dividend + offset;
      const decValue = decDividend / divisor;
      const roundedStr = decValue.toFixed(precision);

      return {
        id,
        categoryId: 'division',
        subType: 'div_decimal',
        displayKaTeX: `${decDividend} \\div ${divisor}`,
        plainTextPrompt: `${decDividend} ÷ ${divisor} = ? (rounded to ${precision} decimal places)`,
        expectedAnswer: roundedStr,
        numericAnswer: decValue,
        acceptableAnswers: [roundedStr, decValue.toString()],
        format: 'decimal',
        decimalPrecision: precision,
        metadata: {
          operands: [decDividend, divisor],
          operator: '÷',
          tag: 'div-decimal',
          details: `${decDividend} ÷ ${divisor} ≈ ${roundedStr}`,
        },
      };
    }

    // Default mode: Exact integer division
    return {
      id,
      categoryId: 'division',
      subType: 'div_exact_integer',
      displayKaTeX: `${dividend} \\div ${divisor}`,
      plainTextPrompt: `${dividend} ÷ ${divisor} = ?`,
      expectedAnswer: quotient.toString(),
      numericAnswer: quotient,
      acceptableAnswers: [quotient.toString()],
      format: 'integer',
      metadata: {
        operands: [dividend, divisor],
        operator: '÷',
        tag: `div-${divisorDigits}d`,
        details: `${dividend} ÷ ${divisor} = ${quotient}`,
      },
    };
  },
};
