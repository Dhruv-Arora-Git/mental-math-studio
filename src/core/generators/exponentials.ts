import { ExponentialsConfig, Question } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomChoice, randomInt } from '../math/prng';

export const ExponentialsGenerator: IQuestionGenerator<ExponentialsConfig> = {
  categoryId: 'exponentials',
  name: 'Exponentials and Number e',
  description: 'Natural logarithms, powers of e, inverse identities, and exponent rules.',
  defaultConfig: {
    categories: {
      naturalLogPowers: true,
      inverseExp: true,
      fundamental: true,
      compound: true,
      smallBasePowers: true,
    },
  },
  generate(config: ExponentialsConfig, prng: PRNG = defaultPRNG): Question {
    const active: string[] = [];
    const cats = config.categories || {
      naturalLogPowers: true,
      inverseExp: true,
      fundamental: true,
      compound: true,
      smallBasePowers: true,
    };

    if (cats.naturalLogPowers) active.push('naturalLogPowers');
    if (cats.inverseExp) active.push('inverseExp');
    if (cats.fundamental) active.push('fundamental');
    if (cats.compound) active.push('compound');
    if (cats.smallBasePowers) active.push('smallBasePowers');

    const chosen = active.length > 0 ? randomChoice(active, prng) : 'naturalLogPowers';
    const id = `exp_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    switch (chosen) {
      case 'naturalLogPowers': {
        // ln(e^n) = n. Can be positive or negative integer.
        const n = randomInt(-5, 12, prng);
        const displayExp = n < 0 ? `(${n})` : `${n}`;

        return {
          id,
          categoryId: 'exponentials',
          subType: 'ln_power',
          displayKaTeX: `\\ln(e^{${displayExp}})`,
          plainTextPrompt: `ln(e^${displayExp}) = ?`,
          expectedAnswer: n.toString(),
          numericAnswer: n,
          acceptableAnswers: [n.toString()],
          format: 'integer',
          metadata: {
            operands: [n],
            operator: 'ln_exp',
            tag: 'ln-power',
            details: `ln(e^${displayExp}) = ${n}`,
          },
        };
      }

      case 'inverseExp': {
        // e^(ln x) = x
        const x = randomInt(2, 99, prng);

        return {
          id,
          categoryId: 'exponentials',
          subType: 'exp_ln_inverse',
          displayKaTeX: `e^{\\ln(${x})}`,
          plainTextPrompt: `e^(ln ${x}) = ?`,
          expectedAnswer: x.toString(),
          numericAnswer: x,
          acceptableAnswers: [x.toString()],
          format: 'integer',
          metadata: {
            operands: [x],
            operator: 'exp_ln',
            tag: 'exp-ln-inverse',
            details: `e^(ln ${x}) = ${x}`,
          },
        };
      }

      case 'fundamental': {
        const variants = ['ln(e)', 'ln(1)', 'e^0', 'ln(e^1)'];
        const chosenVar = randomChoice(variants, prng);

        let katex = '\\ln(e)';
        let ans = 1;
        if (chosenVar === 'ln(1)') {
          katex = '\\ln(1)';
          ans = 0;
        } else if (chosenVar === 'e^0') {
          katex = 'e^0';
          ans = 1;
        } else if (chosenVar === 'ln(e^1)') {
          katex = '\\ln(e^1)';
          ans = 1;
        }

        return {
          id,
          categoryId: 'exponentials',
          subType: 'exp_fundamental',
          displayKaTeX: katex,
          plainTextPrompt: `${katex} = ?`,
          expectedAnswer: ans.toString(),
          numericAnswer: ans,
          acceptableAnswers: [ans.toString()],
          format: 'integer',
          metadata: {
            operands: [ans],
            operator: 'fundamental',
            tag: 'exp-fundamental',
            details: `${katex} = ${ans}`,
          },
        };
      }

      case 'compound': {
        // e.g. ln(e^a * e^b) = a + b or ln(e^a / e^b) = a - b
        const a = randomInt(2, 7, prng);
        const b = randomInt(1, 5, prng);
        const isProduct = prng() < 0.5;

        if (isProduct) {
          const ans = a + b;
          return {
            id,
            categoryId: 'exponentials',
            subType: 'exp_compound_product',
            displayKaTeX: `\\ln(e^{${a}} \\cdot e^{${b}})`,
            plainTextPrompt: `ln(e^${a} * e^${b}) = ?`,
            expectedAnswer: ans.toString(),
            numericAnswer: ans,
            acceptableAnswers: [ans.toString()],
            format: 'integer',
            metadata: {
              operands: [a, b],
              operator: 'compound_product',
              tag: 'exp-compound',
              details: `ln(e^${a} * e^${b}) = ${a} + ${b} = ${ans}`,
            },
          };
        } else {
          const ans = a - b;
          return {
            id,
            categoryId: 'exponentials',
            subType: 'exp_compound_quotient',
            displayKaTeX: `\\ln\\left(\\frac{e^{${a}}}{e^{${b}}}\\right)`,
            plainTextPrompt: `ln(e^${a} / e^${b}) = ?`,
            expectedAnswer: ans.toString(),
            numericAnswer: ans,
            acceptableAnswers: [ans.toString()],
            format: 'integer',
            metadata: {
              operands: [a, b],
              operator: 'compound_quotient',
              tag: 'exp-compound',
              details: `ln(e^${a} / e^${b}) = ${a} - ${b} = ${ans}`,
            },
          };
        }
      }

      case 'smallBasePowers':
      default: {
        // 2^n for n in [2, 10], or 3^n for n in [2, 5], or 5^n for n in [2, 4]
        const bases = [2, 3, 5];
        const base = randomChoice(bases, prng);
        const maxN = base === 2 ? 10 : (base === 3 ? 5 : 4);
        const n = randomInt(2, maxN, prng);
        const ans = Math.pow(base, n);

        return {
          id,
          categoryId: 'exponentials',
          subType: 'small_base_power',
          displayKaTeX: `${base}^{${n}}`,
          plainTextPrompt: `${base}^${n} = ?`,
          expectedAnswer: ans.toString(),
          numericAnswer: ans,
          acceptableAnswers: [ans.toString()],
          format: 'integer',
          metadata: {
            operands: [base, n],
            operator: '^',
            tag: `power-base-${base}`,
            details: `${base}^${n} = ${ans}`,
          },
        };
      }
    }
  },
};
