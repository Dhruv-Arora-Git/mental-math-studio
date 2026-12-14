import { CategoryId, Question } from '../../types';
import { PRNG } from '../math/prng';

export interface IQuestionGenerator<TConfig = any> {
  categoryId: CategoryId;
  name: string;
  description: string;
  defaultConfig: TConfig;
  generate(config: TConfig, prng?: PRNG): Question;
  validateConfig?(config: TConfig): boolean;
}

export class QuestionGeneratorRegistry {
  private static generators: Map<CategoryId, IQuestionGenerator> = new Map();

  public static register(generator: IQuestionGenerator): void {
    this.generators.set(generator.categoryId, generator);
  }

  public static get(categoryId: CategoryId): IQuestionGenerator {
    const gen = this.generators.get(categoryId);
    if (!gen) {
      throw new Error(`Generator for category '${categoryId}' is not registered.`);
    }
    return gen;
  }

  public static getAll(): IQuestionGenerator[] {
    return Array.from(this.generators.values());
  }

  public static has(categoryId: CategoryId): boolean {
    return this.generators.has(categoryId);
  }
}
