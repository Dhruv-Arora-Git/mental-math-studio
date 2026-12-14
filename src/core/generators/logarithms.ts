import { LogarithmsConfig, Question } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomChoice, randomInt } from '../math/prng';

export const LogarithmsGenerator: IQuestionGenerator<LogarithmsConfig> = {
  categoryId: 'logarithms',
  name: 'Logarithms',
  description: 'Logarithmic evaluation, algebraic properties, change of base, and inverse identities.',
  defaultConfig: {
    categories: {
      basic: true,
      product: true,
      quotient: true,
      power: true,
      changeOfBase: true,
      reciprocalInverse: true,
    },
    baseRange: [2, 3, 4, 5, 6, 7, 8, 10],
  },
  generate(config: LogarithmsConfig, prng: PRNG = defaultPRNG): Question {
    const activeCategories: string[] = [];
    const cats = config.categories || {
      basic: true,
      product: true,
      quotient: true,
      power: true,
      changeOfBase: true,
      reciprocalInverse: true,
    };

    if (cats.basic) activeCategories.push('basic');
    if (cats.product) activeCategories.push('product');
    if (cats.quotient) activeCategories.push('quotient');
    if (cats.power) activeCategories.push('power');
    if (cats.changeOfBase) activeCategories.push('changeOfBase');
    if (cats.reciprocalInverse) activeCategories.push('reciprocalInverse');

    const chosenCat = activeCategories.length > 0 ? randomChoice(activeCategories, prng) : 'basic';
    const bases = (config.baseRange && config.baseRange.length > 0) ? config.baseRange : [2, 3, 4, 5, 10];
    const base = randomChoice(bases, prng);

    const id = `log_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    switch (chosenCat) {
      case 'product': {
        // log_b(x) + log_b(y) = log_b(x * y)
        // Choose b in [2, 3, 4, 5, 6]
        const b = randomChoice([2, 3, 4, 5, 6], prng);
        const k1 = randomInt(1, 3, prng);
        const k2 = randomInt(1, 3, prng);
        const x = Math.pow(b, k1);
        const y = Math.pow(b, k2);
        const ans = k1 + k2;

        return {
          id,
          categoryId: 'logarithms',
          subType: 'log_product',
          displayKaTeX: `\\log_{${b}} ${x} + \\log_{${b}} ${y}`,
          plainTextPrompt: `log_${b}(${x}) + log_${b}(${y}) = ?`,
          expectedAnswer: ans.toString(),
          numericAnswer: ans,
          acceptableAnswers: [ans.toString()],
          format: 'integer',
          metadata: {
            operands: [b, x, y],
            operator: 'log_product',
            tag: 'log-product',
            details: `log_${b}(${x}) + log_${b}(${y}) = ${k1} + ${k2} = ${ans}`,
          },
        };
      }

      case 'quotient': {
        // log_b(x) - log_b(y) = log_b(x / y)
        const b = randomChoice([2, 3, 4, 5], prng);
        const k1 = randomInt(3, 5, prng);
        const k2 = randomInt(1, k1 - 1, prng);
        const x = Math.pow(b, k1);
        const y = Math.pow(b, k2);
        const ans = k1 - k2;

        return {
          id,
          categoryId: 'logarithms',
          subType: 'log_quotient',
          displayKaTeX: `\\log_{${b}} ${x} - \\log_{${b}} ${y}`,
          plainTextPrompt: `log_${b}(${x}) - log_${b}(${y}) = ?`,
          expectedAnswer: ans.toString(),
          numericAnswer: ans,
          acceptableAnswers: [ans.toString()],
          format: 'integer',
          metadata: {
            operands: [b, x, y],
            operator: 'log_quotient',
            tag: 'log-quotient',
            details: `log_${b}(${x}) - log_${b}(${y}) = ${k1} - ${k2} = ${ans}`,
          },
        };
      }

      case 'power': {
        // log_b ( (b^k)^p ) = k * p
        const b = randomChoice([2, 3, 5], prng);
        const k = randomInt(1, 2, prng);
        const p = randomInt(2, 4, prng);
        const inner = Math.pow(b, k);
        const ans = k * p;

        return {
          id,
          categoryId: 'logarithms',
          subType: 'log_power',
          displayKaTeX: `\\log_{${b}}(${inner}^{${p}})`,
          plainTextPrompt: `log_${b}(${inner}^${p}) = ?`,
          expectedAnswer: ans.toString(),
          numericAnswer: ans,
          acceptableAnswers: [ans.toString()],
          format: 'integer',
          metadata: {
            operands: [b, inner, p],
            operator: 'log_power',
            tag: 'log-power',
            details: `${p} * log_${b}(${inner}) = ${p} * ${k} = ${ans}`,
          },
        };
      }

      case 'changeOfBase': {
        // log_c(x) / log_c(b) = log_b(x)
        const b = randomChoice([2, 3, 5], prng);
        const c = randomChoice([4, 6, 7, 8, 10], prng);
        const exp = randomInt(2, 4, prng);
        const x = Math.pow(b, exp);

        return {
          id,
          categoryId: 'logarithms',
          subType: 'log_change_of_base',
          displayKaTeX: `\\frac{\\log_{${c}} ${x}}{\\log_{${c}} ${b}}`,
          plainTextPrompt: `log_${c}(${x}) / log_${c}(${b}) = ?`,
          expectedAnswer: exp.toString(),
          numericAnswer: exp,
          acceptableAnswers: [exp.toString()],
          format: 'integer',
          metadata: {
            operands: [c, x, b],
            operator: 'log_change_of_base',
            tag: 'log-change-of-base',
            details: `Change of base = log_${b}(${x}) = ${exp}`,
          },
        };
      }

      case 'reciprocalInverse': {
        const isInverse = prng() < 0.5;
        if (isInverse) {
          // b^(log_b x) = x
          const b = randomChoice([2, 3, 5, 7], prng);
          const x = randomInt(6, 64, prng);
          return {
            id,
            categoryId: 'logarithms',
            subType: 'log_inverse',
            displayKaTeX: `${b}^{\\log_{${b}} ${x}}`,
            plainTextPrompt: `${b}^(log_${b} ${x}) = ?`,
            expectedAnswer: x.toString(),
            numericAnswer: x,
            acceptableAnswers: [x.toString()],
            format: 'integer',
            metadata: {
              operands: [b, x],
              operator: 'log_inverse',
              tag: 'log-inverse',
              details: `${b}^(log_${b} ${x}) = ${x}`,
            },
          };
        } else {
          // log_b(1 / b^k) = -k
          const b = randomChoice([2, 3, 4, 5], prng);
          const k = randomInt(1, 3, prng);
          const denom = Math.pow(b, k);
          const ans = -k;

          return {
            id,
            categoryId: 'logarithms',
            subType: 'log_reciprocal',
            displayKaTeX: `\\log_{${b}}\\left(\\frac{1}{${denom}}\\right)`,
            plainTextPrompt: `log_${b}(1/${denom}) = ?`,
            expectedAnswer: ans.toString(),
            numericAnswer: ans,
            acceptableAnswers: [ans.toString()],
            format: 'integer',
            metadata: {
              operands: [b, denom],
              operator: 'log_reciprocal',
              tag: 'log-reciprocal',
              details: `log_${b}(1/${denom}) = -${k}`,
            },
          };
        }
      }

      case 'basic':
      default: {
        // log_b(b^k) = k
        let maxExp = 4;
        if (base === 2) maxExp = 7;
        else if (base === 3) maxExp = 5;
        else if (base <= 5) maxExp = 4;
        else maxExp = 3;

        const exp = randomInt(1, maxExp, prng);
        const argument = Math.pow(base, exp);

        return {
          id,
          categoryId: 'logarithms',
          subType: 'log_basic',
          displayKaTeX: `\\log_{${base}} ${argument}`,
          plainTextPrompt: `log_${base}(${argument}) = ?`,
          expectedAnswer: exp.toString(),
          numericAnswer: exp,
          acceptableAnswers: [exp.toString()],
          format: 'integer',
          metadata: {
            operands: [base, argument],
            operator: 'log',
            tag: `log-base-${base}`,
            details: `log_${base}(${argument}) = ${exp}`,
          },
        };
      }
    }
  },
};
