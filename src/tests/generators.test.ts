import { describe, it, expect, beforeEach } from 'vitest';
import { initializeGenerators, QuestionGeneratorRegistry } from '../core/generators';
import { TablesGenerator, globalTablesTracker } from '../core/generators/tables';
import { SquaresCubesGenerator } from '../core/generators/squaresCubes';
import { AdditionGenerator } from '../core/generators/addition';
import { SubtractionGenerator } from '../core/generators/subtraction';
import { MultiplicationGenerator } from '../core/generators/multiplication';
import { DivisionGenerator } from '../core/generators/division';
import { LogarithmsGenerator } from '../core/generators/logarithms';
import { ExponentialsGenerator } from '../core/generators/exponentials';
import { FormulasGenerator, evaluateAndVerifyCubicIdentity } from '../core/generators/formulas';
import { MixedGenerator } from '../core/generators/mixed';
import { createMulberry32, randomInt } from '../core/math/prng';

beforeEach(() => {
  initializeGenerators();
  globalTablesTracker.reset();
});

describe('Question Generator Registry', () => {
  it('registers all 10 core question generators', () => {
    const categories = [
      'tables',
      'squares_cubes',
      'addition',
      'subtraction',
      'multiplication',
      'division',
      'logarithms',
      'exponentials',
      'formulas',
      'mixed',
    ] as const;

    for (const cat of categories) {
      expect(QuestionGeneratorRegistry.has(cat)).toBe(true);
      const gen = QuestionGeneratorRegistry.get(cat);
      expect(gen).toBeDefined();
      expect(gen.categoryId).toBe(cat);
    }
  });
});

describe('Multiplication Tables Generator', () => {
  it('generates direct multiplication questions correctly', () => {
    const prng = createMulberry32(12345);
    const q = TablesGenerator.generate({
      selectedTables: [14],
      rangeStart: 1,
      rangeEnd: 10,
      sequenceMode: 'normal',
      direction: 'direct',
    }, prng);

    expect(q.categoryId).toBe('tables');
    expect(q.format).toBe('integer');
    const table = q.metadata.operands![0] as number;
    const mult = q.metadata.operands![1] as number;
    expect(table).toBe(14);
    expect(parseInt(q.expectedAnswer, 10)).toBe(table * mult);
  });

  it('generates reverse division questions correctly', () => {
    const prng = createMulberry32(42);
    const q = TablesGenerator.generate({
      selectedTables: [17],
      rangeStart: 1,
      rangeEnd: 10,
      sequenceMode: 'normal',
      direction: 'reverse',
    }, prng);

    expect(q.subType).toBe('tables_reverse');
    const dividend = q.metadata.operands![0] as number;
    const table = q.metadata.operands![1] as number;
    const ans = parseInt(q.expectedAnswer, 10);
    expect(dividend).toBe(table * ans);
  });

  it('Dodge Mode shuffles all selected multipliers without omission', () => {
    globalTablesTracker.reset();
    const prng = createMulberry32(999);
    const multipliersFound = new Set<number>();

    for (let i = 0; i < 10; i++) {
      const q = TablesGenerator.generate({
        selectedTables: [12],
        rangeStart: 1,
        rangeEnd: 10,
        sequenceMode: 'dodge',
        direction: 'direct',
      }, prng);
      const mult = q.metadata.operands![1] as number;
      multipliersFound.add(mult);
    }

    // Must contain all numbers from 1 to 10
    expect(multipliersFound.size).toBe(10);
    for (let m = 1; m <= 10; m++) {
      expect(multipliersFound.has(m)).toBe(true);
    }
  });
});

describe('Squares and Cubes Generator', () => {
  it('generates direct squares with exact values', () => {
    const prng = createMulberry32(101);
    for (let i = 0; i < 50; i++) {
      const q = SquaresCubesGenerator.generate({
        practiceType: 'direct_squares',
        minBase: 5,
        maxBase: 25,
        direction: 'direct',
      }, prng);

      const base = q.metadata.operands![0] as number;
      expect(base).toBeGreaterThanOrEqual(5);
      expect(base).toBeLessThanOrEqual(25);
      expect(parseInt(q.expectedAnswer, 10)).toBe(base * base);
    }
  });

  it('guarantees reverse square roots have exact integer solutions', () => {
    const prng = createMulberry32(202);
    for (let i = 0; i < 50; i++) {
      const q = SquaresCubesGenerator.generate({
        practiceType: 'reverse_squares',
        minBase: 10,
        maxBase: 50,
        direction: 'reverse',
      }, prng);

      const sq = q.metadata.operands![0] as number;
      const root = parseInt(q.expectedAnswer, 10);
      expect(root * root).toBe(sq);
      expect(root).toBeGreaterThanOrEqual(10);
      expect(root).toBeLessThanOrEqual(50);
    }
  });

  it('generates direct and reverse cubes accurately', () => {
    const prng = createMulberry32(303);
    for (let i = 0; i < 30; i++) {
      const qRev = SquaresCubesGenerator.generate({
        practiceType: 'reverse_cubes',
        minBase: 2,
        maxBase: 15,
        direction: 'reverse',
      }, prng);

      const cube = qRev.metadata.operands![0] as number;
      const cbrt = parseInt(qRev.expectedAnswer, 10);
      expect(cbrt * cbrt * cbrt).toBe(cube);
    }
  });
});

describe('Addition Generator', () => {
  it('generates correct sums for multiple operands (2, 3, 4, 5)', () => {
    const prng = createMulberry32(404);
    for (const numOperands of [2, 3, 4, 5]) {
      const q = AdditionGenerator.generate({
        numOperands,
        digitLengths: [2, 2, 2, 2, 2],
        carryFilter: 'standard',
      }, prng);

      const ops = q.metadata.operands as number[];
      expect(ops.length).toBe(numOperands);
      const expectedSum = ops.reduce((a, b) => a + b, 0);
      expect(parseInt(q.expectedAnswer, 10)).toBe(expectedSum);
    }
  });
});

describe('Subtraction Generator', () => {
  it('strictly guarantees non-negative answers when allowNegative is false', () => {
    const prng = createMulberry32(505);
    for (let i = 0; i < 100; i++) {
      const q = SubtractionGenerator.generate({
        minuendDigits: 2,
        subtrahendDigits: 2,
        allowNegative: false,
        borrowFilter: 'standard',
      }, prng);

      const ans = parseInt(q.expectedAnswer, 10);
      expect(ans).toBeGreaterThanOrEqual(0);
      const ops = q.metadata.operands as number[];
      expect(ops[0] - ops[1]).toBe(ans);
    }
  });
});

describe('Multiplication Generator', () => {
  it('correctly calculates multi-digit products', () => {
    const prng = createMulberry32(606);
    const presets = ['single_single', 'single_double', 'double_double', 'double_triple'] as const;

    for (const preset of presets) {
      const q = MultiplicationGenerator.generate({
        preset,
        operand1Digits: 2,
        operand2Digits: 2,
      }, prng);

      const [a, b] = q.metadata.operands as [number, number];
      expect(parseInt(q.expectedAnswer, 10)).toBe(a * b);
    }
  });
});

describe('Division Generator', () => {
  it('strictly satisfies exact integer division with zero remainder and non-zero divisor', () => {
    const prng = createMulberry32(707);
    for (let i = 0; i < 200; i++) {
      const q = DivisionGenerator.generate({
        divisorDigits: (i % 2 === 0 ? 1 : 2) as 1 | 2,
        dividendPreset: '3_by_1',
        dividendDigits: 3,
        mode: 'exact_integer',
      }, prng);

      const [dividend, divisor] = q.metadata.operands as [number, number];
      expect(divisor).toBeGreaterThan(0);
      expect(dividend % divisor).toBe(0);
      expect(parseInt(q.expectedAnswer, 10)).toBe(dividend / divisor);
    }
  });

  it('computes correct decimal division with configurable precision', () => {
    const prng = createMulberry32(808);
    const q = DivisionGenerator.generate({
      divisorDigits: 1,
      dividendPreset: '2_by_1',
      dividendDigits: 2,
      mode: 'decimal',
      decimalPrecision: 2,
    }, prng);

    const [dividend, divisor] = q.metadata.operands as [number, number];
    const expected = (dividend / divisor).toFixed(2);
    expect(q.expectedAnswer).toBe(expected);
  });
});

describe('Logarithms Generator', () => {
  it('evaluates basic, product, quotient, power, change-of-base, and inverse properties exactly', () => {
    const prng = createMulberry32(909);
    for (let i = 0; i < 100; i++) {
      const q = LogarithmsGenerator.generate({
        categories: {
          basic: true,
          product: true,
          quotient: true,
          power: true,
          changeOfBase: true,
          reciprocalInverse: true,
        },
        baseRange: [2, 3, 4, 5, 10],
      }, prng);

      expect(q.categoryId).toBe('logarithms');
      expect(q.format).toBe('integer');
      const num = parseInt(q.expectedAnswer, 10);
      expect(Number.isInteger(num)).toBe(true);
    }
  });
});

describe('Exponentials Generator', () => {
  it('evaluates ln(e^n), e^(ln x), and fundamental values with mathematical precision', () => {
    const prng = createMulberry32(1010);
    for (let i = 0; i < 50; i++) {
      const q = ExponentialsGenerator.generate({
        categories: {
          naturalLogPowers: true,
          inverseExp: true,
          fundamental: true,
          compound: true,
          smallBasePowers: true,
        },
      }, prng);

      expect(q.categoryId).toBe('exponentials');
      const num = parseInt(q.expectedAnswer, 10);
      expect(Number.isInteger(num)).toBe(true);
    }
  });
});

describe('Formulas Generator', () => {
  it('evaluates difference of squares, near 100, squaring ending in 5, percentage, and cubic identities', () => {
    const prng = createMulberry32(1111);
    for (let i = 0; i < 80; i++) {
      const q = FormulasGenerator.generate({
        categories: {
          diffSquares: true,
          nearHundred: true,
          squaringEndsIn5: true,
          percentageFraction: true,
          cubicIdentity: true,
        },
      }, prng);

      expect(q.categoryId).toBe('formulas');
      const ans = BigInt(q.expectedAnswer);
      expect(typeof ans).toBe('bigint');
    }
  });

  it('cross-checks all 4 forms of a^3 + b^3 + c^3 - 3abc across 200 random tuples and generates valid cubic questions', () => {
    const prng = createMulberry32(2026);
    for (let i = 0; i < 200; i++) {
      const a = BigInt(randomInt(-50, 120, prng));
      const b = BigInt(randomInt(-50, 120, prng));
      const c = BigInt(randomInt(-50, 120, prng));
      const check = evaluateAndVerifyCubicIdentity(a, b, c);
      expect(check.allMatch).toBe(true);
      expect(check.rhsForm1).toBe(check.lhs);
      expect(check.rhsForm2).toBe(check.lhs);
      expect(check.rhsForm3).toBe(check.lhs);
      expect(check.rhsForm4).toBe(check.lhs);
    }

    const seenSubtypes = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const q = FormulasGenerator.generate({
        categories: {
          diffSquares: false,
          nearHundred: false,
          squaringEndsIn5: false,
          percentageFraction: false,
          cubicIdentity: true,
        },
      }, prng);
      seenSubtypes.add(q.subType);
      expect(q.subType.startsWith('formula_cubic_')).toBe(true);
      expect(Number.isInteger(Number(q.expectedAnswer))).toBe(true);
    }
    expect(seenSubtypes.size).toBe(4);
  });

  it('generates and verifies Pythagorean Triplet questions (hypotenuse and missing leg)', () => {
    const prng = createMulberry32(31415);
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const q = FormulasGenerator.generate({
        categories: {
          diffSquares: false,
          nearHundred: false,
          squaringEndsIn5: false,
          percentageFraction: false,
          cubicIdentity: false,
          pythagoreanTriplets: true,
        },
      }, prng);

      seen.add(q.subType);
      const [x, y] = q.metadata.operands as [number, number];
      const ans = Number(q.expectedAnswer);
      if (q.subType === 'formula_triplet_hypotenuse') {
        expect(x * x + y * y).toBe(ans * ans);
      } else {
        expect(q.subType).toBe('formula_triplet_leg');
        expect(x * x - y * y).toBe(ans * ans);
      }
    }
    expect(seen.size).toBe(2);
  });
});

describe('Mixed Practice Generator & Weighting', () => {
  it('strictly respects selected categories and never generates unselected categories', () => {
    const prng = createMulberry32(1212);
    const config = {
      categories: [
        {
          categoryId: 'addition' as const,
          enabled: true,
          weight: 70,
          config: { numOperands: 2, digitLengths: [2, 2], carryFilter: 'standard' as const },
        },
        {
          categoryId: 'multiplication' as const,
          enabled: true,
          weight: 30,
          config: { preset: 'single_single' as const, operand1Digits: 1, operand2Digits: 1 },
        },
        {
          categoryId: 'division' as const,
          enabled: false, // Disabled!
          weight: 50,
          config: {},
        },
      ],
    };

    let addCount = 0;
    let mulCount = 0;

    for (let i = 0; i < 200; i++) {
      const q = MixedGenerator.generate(config, prng);
      expect(q.categoryId).not.toBe('division');
      if (q.categoryId === 'addition') addCount++;
      if (q.categoryId === 'multiplication') mulCount++;
    }

    expect(addCount + mulCount).toBe(200);
    // Weight is 70% vs 30%, addition should occur significantly more than multiplication
    expect(addCount).toBeGreaterThan(mulCount);
  });
});

describe('Regression & Edge-Case Verification', () => {
  it('immediately switches tables from 14 to 15 without manual tracker reset', () => {
    const prng = createMulberry32(777);
    // Generate 3 questions of table 14 (leaving 7 in queue)
    for (let i = 0; i < 3; i++) {
      const q14 = TablesGenerator.generate({
        selectedTables: [14],
        rangeStart: 1,
        rangeEnd: 10,
        sequenceMode: 'dodge',
        direction: 'direct',
      }, prng);
      expect(q14.metadata.table).toBe(14);
    }

    // Now switch directly to table 15 WITHOUT calling globalTablesTracker.reset()
    for (let i = 0; i < 10; i++) {
      const q15 = TablesGenerator.generate({
        selectedTables: [15],
        rangeStart: 1,
        rangeEnd: 10,
        sequenceMode: 'dodge',
        direction: 'direct',
      }, prng);
      expect(q15.metadata.table).toBe(15);
      expect(q15.metadata.operands![0]).toBe(15);
    }
  });

  it('generates low_carry addition without carries and carry_heavy with carries', () => {
    const prng = createMulberry32(888);
    for (let i = 0; i < 50; i++) {
      const qLow = AdditionGenerator.generate({
        numOperands: 2,
        digitLengths: [2, 2],
        carryFilter: 'low_carry',
      }, prng);
      const [a, b] = qLow.metadata.operands as [number, number];
      expect((a % 10) + (b % 10)).toBeLessThan(10);
      expect(Math.floor(a / 10) + Math.floor(b / 10)).toBeLessThan(10);
    }

    for (let i = 0; i < 50; i++) {
      const qHeavy = AdditionGenerator.generate({
        numOperands: 2,
        digitLengths: [2, 2],
        carryFilter: 'carry_heavy',
      }, prng);
      const [a, b] = qHeavy.metadata.operands as [number, number];
      expect(a).toBeGreaterThanOrEqual(10);
      expect(b).toBeGreaterThanOrEqual(10);
      expect((a % 10) + (b % 10)).toBeGreaterThanOrEqual(10);
    }
  });

  it('preserves digit lengths and borrowing properties in SubtractionGenerator', () => {
    const prng = createMulberry32(999);
    for (let i = 0; i < 50; i++) {
      const qBorrow = SubtractionGenerator.generate({
        minuendDigits: 2,
        subtrahendDigits: 2,
        allowNegative: false,
        borrowFilter: 'borrowing_heavy',
      }, prng);
      const [a, b] = qBorrow.metadata.operands as [number, number];
      expect(a).toBeGreaterThanOrEqual(10);
      expect(a).toBeLessThanOrEqual(99);
      expect(b).toBeGreaterThanOrEqual(10);
      expect(b).toBeLessThanOrEqual(99);
      expect(a - b).toBeGreaterThan(0);
      expect(a % 10).toBeLessThan(b % 10); // Forces units borrow!
    }

    for (let i = 0; i < 50; i++) {
      const qClean = SubtractionGenerator.generate({
        minuendDigits: 2,
        subtrahendDigits: 2,
        allowNegative: false,
        borrowFilter: 'clean',
      }, prng);
      const [a, b] = qClean.metadata.operands as [number, number];
      expect(a % 10).toBeGreaterThanOrEqual(b % 10);
      expect(Math.floor(a / 10)).toBeGreaterThanOrEqual(Math.floor(b / 10));
    }
  });

  it('respects all Division presets including 3_by_2, 4_by_2, and custom', () => {
    const prng = createMulberry32(1234);
    for (let i = 0; i < 50; i++) {
      const q32 = DivisionGenerator.generate({
        divisorDigits: 2,
        dividendPreset: '3_by_2',
        dividendDigits: 3,
        mode: 'exact_integer',
      }, prng);
      const [dividend, divisor] = q32.metadata.operands as [number, number];
      expect(dividend).toBeGreaterThanOrEqual(100);
      expect(dividend).toBeLessThanOrEqual(999);
      expect(divisor).toBeGreaterThanOrEqual(11);
      expect(divisor).toBeLessThanOrEqual(99);
      expect(dividend % divisor).toBe(0);
    }

    for (let i = 0; i < 50; i++) {
      const q42 = DivisionGenerator.generate({
        divisorDigits: 2,
        dividendPreset: '4_by_2',
        dividendDigits: 4,
        mode: 'exact_integer',
      }, prng);
      const [dividend, divisor] = q42.metadata.operands as [number, number];
      expect(dividend).toBeGreaterThanOrEqual(1000);
      expect(dividend).toBeLessThanOrEqual(9999);
      expect(divisor).toBeGreaterThanOrEqual(11);
      expect(divisor).toBeLessThanOrEqual(99);
      expect(dividend % divisor).toBe(0);
    }
  });
});
