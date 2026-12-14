import { QuestionGeneratorRegistry } from './base';
import { TablesGenerator } from './tables';
import { SquaresCubesGenerator } from './squaresCubes';
import { AdditionGenerator } from './addition';
import { SubtractionGenerator } from './subtraction';
import { MultiplicationGenerator } from './multiplication';
import { DivisionGenerator } from './division';
import { LogarithmsGenerator } from './logarithms';
import { ExponentialsGenerator } from './exponentials';
import { FormulasGenerator } from './formulas';
import { MixedGenerator } from './mixed';

export function initializeGenerators(): void {
  QuestionGeneratorRegistry.register(TablesGenerator);
  QuestionGeneratorRegistry.register(SquaresCubesGenerator);
  QuestionGeneratorRegistry.register(AdditionGenerator);
  QuestionGeneratorRegistry.register(SubtractionGenerator);
  QuestionGeneratorRegistry.register(MultiplicationGenerator);
  QuestionGeneratorRegistry.register(DivisionGenerator);
  QuestionGeneratorRegistry.register(LogarithmsGenerator);
  QuestionGeneratorRegistry.register(ExponentialsGenerator);
  QuestionGeneratorRegistry.register(FormulasGenerator);
  QuestionGeneratorRegistry.register(MixedGenerator);
}

// Auto-initialize on module load
initializeGenerators();

export * from './base';
export * from './tables';
export * from './squaresCubes';
export * from './addition';
export * from './subtraction';
export * from './multiplication';
export * from './division';
export * from './logarithms';
export * from './exponentials';
export * from './formulas';
export * from './mixed';
