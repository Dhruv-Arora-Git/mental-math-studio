import { MixedConfig, Question } from '../../types';
import { IQuestionGenerator, QuestionGeneratorRegistry } from './base';
import { PRNG, defaultPRNG } from '../math/prng';

export const MixedGenerator: IQuestionGenerator<MixedConfig> = {
  categoryId: 'mixed',
  name: 'Mixed Practice',
  description: 'Custom multi-operation training builder with weighted category frequencies.',
  defaultConfig: {
    categories: [
      {
        categoryId: 'addition',
        enabled: true,
        weight: 30,
        config: { numOperands: 2, digitLengths: [2, 2], carryFilter: 'standard' },
      },
      {
        categoryId: 'subtraction',
        enabled: true,
        weight: 30,
        config: { minuendDigits: 2, subtrahendDigits: 2, allowNegative: false, borrowFilter: 'standard' },
      },
      {
        categoryId: 'multiplication',
        enabled: true,
        weight: 40,
        config: { preset: 'single_double', operand1Digits: 1, operand2Digits: 2 },
      },
    ],
  },
  generate(config: MixedConfig, prng: PRNG = defaultPRNG): Question {
    const enabledItems = (config.categories || []).filter(item => item.enabled && item.weight > 0);

    if (enabledItems.length === 0) {
      // Fallback to simple addition if nothing enabled
      const fallbackGen = QuestionGeneratorRegistry.get('addition');
      return fallbackGen.generate(fallbackGen.defaultConfig, prng);
    }

    // Discrete cumulative distribution sampling
    const totalWeight = enabledItems.reduce((acc, curr) => acc + curr.weight, 0);
    const r = prng() * totalWeight;

    let cumulative = 0;
    let selectedItem = enabledItems[0];
    for (const item of enabledItems) {
      cumulative += item.weight;
      if (r <= cumulative) {
        selectedItem = item;
        break;
      }
    }

    const generator = QuestionGeneratorRegistry.get(selectedItem.categoryId);
    const subConfig = selectedItem.config || generator.defaultConfig;
    const question = generator.generate(subConfig, prng);

    // Annotate with mixed tag
    return {
      ...question,
      metadata: {
        ...question.metadata,
        tag: `mixed-${selectedItem.categoryId}`,
      },
    };
  },
};
