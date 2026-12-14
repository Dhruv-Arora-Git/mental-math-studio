import { Question, SquaresCubesConfig } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomChoice, randomInt } from '../math/prng';

export const SquaresCubesGenerator: IQuestionGenerator<SquaresCubesConfig> = {
  categoryId: 'squares_cubes',
  name: 'Squares and Cubes',
  description: 'Direct and reverse calculation of squares, cubes, and integer roots.',
  defaultConfig: {
    practiceType: 'direct_squares',
    minBase: 2,
    maxBase: 30,
    direction: 'direct',
  },
  generate(config: SquaresCubesConfig, prng: PRNG = defaultPRNG): Question {
    const minB = Math.max(1, Math.min(config.minBase || 2, config.maxBase || 30));
    const maxB = Math.max(minB, Math.max(config.minBase || 2, config.maxBase || 30));
    const base = randomInt(minB, maxB, prng);

    let chosenType = config.practiceType || 'direct_squares';
    if (chosenType === 'mixed') {
      const dir = config.direction || 'mixed';
      if (dir === 'direct') {
        chosenType = randomChoice(['direct_squares', 'direct_cubes'], prng);
      } else if (dir === 'reverse') {
        chosenType = randomChoice(['reverse_squares', 'reverse_cubes'], prng);
      } else {
        chosenType = randomChoice(
          ['direct_squares', 'reverse_squares', 'direct_cubes', 'reverse_cubes'],
          prng
        );
      }
    }

    const isCube = chosenType.includes('cube');
    const isReverse = chosenType.includes('reverse');
    const id = `sqcb_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    if (isCube) {
      const cubeVal = base * base * base;
      if (isReverse) {
        return {
          id,
          categoryId: 'squares_cubes',
          subType: 'reverse_cube',
          displayKaTeX: `\\sqrt[3]{${cubeVal}}`,
          plainTextPrompt: `${cubeVal} is the cube of which number?`,
          expectedAnswer: base.toString(),
          numericAnswer: base,
          acceptableAnswers: [base.toString()],
          format: 'integer',
          metadata: {
            operands: [cubeVal],
            operator: '∛',
            tag: 'cube-root',
            details: `Base ${base}^3 = ${cubeVal}`,
          },
        };
      } else {
        return {
          id,
          categoryId: 'squares_cubes',
          subType: 'direct_cube',
          displayKaTeX: `${base}^3`,
          plainTextPrompt: `${base}³ = ?`,
          expectedAnswer: cubeVal.toString(),
          numericAnswer: cubeVal,
          acceptableAnswers: [cubeVal.toString()],
          format: 'integer',
          metadata: {
            operands: [base],
            operator: '^3',
            tag: 'direct-cube',
            details: `${base}^3 = ${cubeVal}`,
          },
        };
      }
    } else {
      const sqVal = base * base;
      if (isReverse) {
        return {
          id,
          categoryId: 'squares_cubes',
          subType: 'reverse_square',
          displayKaTeX: `\\sqrt{${sqVal}}`,
          plainTextPrompt: `${sqVal} is the square of which number?`,
          expectedAnswer: base.toString(),
          numericAnswer: base,
          acceptableAnswers: [base.toString()],
          format: 'integer',
          metadata: {
            operands: [sqVal],
            operator: '√',
            tag: 'square-root',
            details: `Base ${base}^2 = ${sqVal}`,
          },
        };
      } else {
        return {
          id,
          categoryId: 'squares_cubes',
          subType: 'direct_square',
          displayKaTeX: `${base}^2`,
          plainTextPrompt: `${base}² = ?`,
          expectedAnswer: sqVal.toString(),
          numericAnswer: sqVal,
          acceptableAnswers: [sqVal.toString()],
          format: 'integer',
          metadata: {
            operands: [base],
            operator: '^2',
            tag: 'direct-square',
            details: `${base}^2 = ${sqVal}`,
          },
        };
      }
    }
  },
};
