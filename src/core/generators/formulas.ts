import { FormulasConfig, Question } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, randomChoice, randomInt } from '../math/prng';

/**
 * Independently evaluates and cross-checks all 4 algebraic identities for:
 *   a^3 + b^3 + c^3 - 3abc
 * using BigInt for exact integer safety.
 */
export function evaluateAndVerifyCubicIdentity(a: bigint, b: bigint, c: bigint): {
  lhs: bigint;
  rhsForm1: bigint;
  rhsForm2: bigint;
  rhsForm3: bigint;
  rhsForm4: bigint;
  sum: bigint;
  sumSquares: bigint;
  pairwiseProducts: bigint;
  allMatch: boolean;
} {
  const sum = a + b + c;
  const sumSquares = a * a + b * b + c * c;
  const pairwiseProducts = a * b + b * c + c * a;

  // Direct LHS: a^3 + b^3 + c^3 - 3abc
  const lhs = a * a * a + b * b * b + c * c * c - 3n * a * b * c;

  // Form 1: (a + b + c)(a^2 + b^2 + c^2 - ab - bc - ac)
  const rhsForm1 = sum * (sumSquares - pairwiseProducts);

  // Form 2: (a + b + c)[(a + b + c)^2 - 3(ab + bc + ac)]
  const rhsForm2 = sum * (sum * sum - 3n * pairwiseProducts);

  // Form 3: ((a + b + c) / 2) * [3(a^2 + b^2 + c^2) - (a + b + c)^2]
  const rhs3Numerator = sum * (3n * sumSquares - sum * sum);
  const rhsForm3 = rhs3Numerator / 2n;

  // Form 4: ((a + b + c) / 2) * [(a - b)^2 + (b - c)^2 + (c - a)^2]
  const diffSqSum = (a - b) * (a - b) + (b - c) * (b - c) + (c - a) * (c - a);
  const rhs4Numerator = sum * diffSqSum;
  const rhsForm4 = rhs4Numerator / 2n;

  const allMatch =
    lhs === rhsForm1 &&
    lhs === rhsForm2 &&
    rhs3Numerator % 2n === 0n &&
    lhs === rhsForm3 &&
    rhs4Numerator % 2n === 0n &&
    lhs === rhsForm4;

  return {
    lhs,
    rhsForm1,
    rhsForm2,
    rhsForm3,
    rhsForm4,
    sum,
    sumSquares,
    pairwiseProducts,
    allMatch,
  };
}

function generateCubicIdentityQuestion(id: string, prng: PRNG): Question {
  const variant = randomChoice(['form4_near', 'form2_sum_prod', 'form3_sum_sq', 'zero_sum'], prng);

  if (variant === 'form4_near') {
    // Near-equal integers so Form 4: (a+b+c)/2 * [(a-b)^2 + (b-c)^2 + (c-a)^2] solves in seconds
    const mid = randomInt(12, 99, prng);
    const step1 = randomInt(1, 2, prng);
    const step2 = randomInt(1, 2, prng);
    const a = BigInt(mid - step1);
    const b = BigInt(mid);
    const c = BigInt(mid + step2);

    const check = evaluateAndVerifyCubicIdentity(a, b, c);
    if (!check.allMatch) {
      throw new Error('Cubic identity cross-check failed');
    }

    const ansStr = check.lhs.toString();
    return {
      id,
      categoryId: 'formulas',
      subType: 'formula_cubic_form4',
      displayKaTeX: `${a}^3 + ${b}^3 + ${c}^3 - 3(${a})(${b})(${c})`,
      plainTextPrompt: `${a}³ + ${b}³ + ${c}³ - 3(${a})(${b})(${c}) = ?`,
      expectedAnswer: ansStr,
      numericAnswer: check.lhs,
      acceptableAnswers: [ansStr],
      format: 'integer',
      metadata: {
        operands: [a, b, c],
        operator: 'cubic_form4',
        tag: 'formula-cubic-form4',
        details: `Form 4: (${check.sum}/2) × [(${a}-${b})² + (${b}-${c})² + (${c}-${a})²] = ${ansStr}`,
      },
    };
  }

  if (variant === 'form2_sum_prod') {
    // Given a+b+c and ab+bc+ac -> Form 2: (a+b+c)[(a+b+c)^2 - 3(ab+bc+ac)]
    const a = BigInt(randomInt(1, 7, prng));
    const b = BigInt(randomInt(1, 7, prng));
    const c = BigInt(randomInt(1, 7, prng));

    const check = evaluateAndVerifyCubicIdentity(a, b, c);
    if (!check.allMatch) {
      throw new Error('Cubic identity cross-check failed');
    }

    const ansStr = check.lhs.toString();
    return {
      id,
      categoryId: 'formulas',
      subType: 'formula_cubic_form2',
      displayKaTeX: `\\begin{aligned} a+b+c = ${check.sum},\\;\\; ab+bc+ca = ${check.pairwiseProducts} \\\\ a^3 + b^3 + c^3 - 3abc = \\text{?} \\end{aligned}`,
      plainTextPrompt: `Given a+b+c=${check.sum} and ab+bc+ca=${check.pairwiseProducts}, find a³+b³+c³-3abc`,
      expectedAnswer: ansStr,
      numericAnswer: check.lhs,
      acceptableAnswers: [ansStr],
      format: 'integer',
      metadata: {
        operands: [check.sum, check.pairwiseProducts],
        operator: 'cubic_form2',
        tag: 'formula-cubic-form2',
        details: `Form 2: ${check.sum} × (${check.sum}² - 3×${check.pairwiseProducts}) = ${ansStr}`,
      },
    };
  }

  if (variant === 'form3_sum_sq') {
    // Given a+b+c and a^2+b^2+c^2 -> Form 3: ((a+b+c)/2)[3(a^2+b^2+c^2) - (a+b+c)^2]
    const a = BigInt(randomInt(1, 7, prng));
    const b = BigInt(randomInt(1, 7, prng));
    const c = BigInt(randomInt(1, 7, prng));

    const check = evaluateAndVerifyCubicIdentity(a, b, c);
    if (!check.allMatch) {
      throw new Error('Cubic identity cross-check failed');
    }

    const ansStr = check.lhs.toString();
    return {
      id,
      categoryId: 'formulas',
      subType: 'formula_cubic_form3',
      displayKaTeX: `\\begin{aligned} a+b+c = ${check.sum},\\;\\; a^2+b^2+c^2 = ${check.sumSquares} \\\\ a^3 + b^3 + c^3 - 3abc = \\text{?} \\end{aligned}`,
      plainTextPrompt: `Given a+b+c=${check.sum} and a²+b²+c²=${check.sumSquares}, find a³+b³+c³-3abc`,
      expectedAnswer: ansStr,
      numericAnswer: check.lhs,
      acceptableAnswers: [ansStr],
      format: 'integer',
      metadata: {
        operands: [check.sum, check.sumSquares],
        operator: 'cubic_form3',
        tag: 'formula-cubic-form3',
        details: `Form 3: (${check.sum}/2) × (3×${check.sumSquares} - ${check.sum}²) = ${ansStr}`,
      },
    };
  }

  // Zero-sum corollary: when a + b + c = 0, a^3 + b^3 + c^3 = 3abc
  const a = BigInt(randomInt(2, 9, prng));
  const b = BigInt(randomInt(2, 9, prng));
  const c = -(a + b);

  const check = evaluateAndVerifyCubicIdentity(a, b, c);
  if (!check.allMatch || check.lhs !== 0n) {
    throw new Error('Cubic zero-sum cross-check failed');
  }

  const target = a * a * a + b * b * b + c * c * c; // equals 3abc
  const threeAbc = 3n * a * b * c;
  if (target !== threeAbc) {
    throw new Error('Cubic zero-sum corollary mismatch');
  }

  const ansStr = target.toString();
  return {
    id,
    categoryId: 'formulas',
    subType: 'formula_cubic_zero_sum',
    displayKaTeX: `(${a})^3 + (${b})^3 + (${c})^3`,
    plainTextPrompt: `(${a})³ + (${b})³ + (${c})³ = ?`,
    expectedAnswer: ansStr,
    numericAnswer: target,
    acceptableAnswers: [ansStr],
    format: 'integer',
    metadata: {
      operands: [a, b, c],
      operator: 'cubic_zero_sum',
      tag: 'formula-cubic-zero-sum',
      details: `Since ${a}+(${b})+(${c})=0, sum of cubes = 3abc = ${ansStr}`,
    },
  };
}

const PYTHAGOREAN_TRIPLETS: ReadonlyArray<[number, number, number]> = [
  [3, 4, 5],
  [5, 12, 13],
  [7, 24, 25],
  [8, 15, 17],
  [9, 40, 41],
  [11, 60, 61],
  [12, 35, 37],
  [20, 21, 29],
  [28, 45, 53],
  [33, 56, 65],
  [36, 77, 85],
  [39, 80, 89],
  [48, 55, 73],
  [65, 72, 97],
];

function generatePythagoreanTripletQuestion(id: string, prng: PRNG): Question {
  const [pa, pb, pc] = randomChoice(PYTHAGOREAN_TRIPLETS, prng);
  const scale = pc <= 30 ? randomChoice([1, 2, 3], prng) : 1;
  const a = pa * scale;
  const b = pb * scale;
  const c = pc * scale;

  // Verify a^2 + b^2 === c^2 in BigInt
  const a2 = BigInt(a) * BigInt(a);
  const b2 = BigInt(b) * BigInt(b);
  const c2 = BigInt(c) * BigInt(c);
  if (a2 + b2 !== c2) {
    throw new Error(`Invalid Pythagorean triplet (${a}, ${b}, ${c})`);
  }

  const askHypotenuse = prng() < 0.5;
  if (askHypotenuse) {
    return {
      id,
      categoryId: 'formulas',
      subType: 'formula_triplet_hypotenuse',
      displayKaTeX: `\\sqrt{${a}^2 + ${b}^2}`,
      plainTextPrompt: `√(${a}² + ${b}²) = ?`,
      expectedAnswer: c.toString(),
      numericAnswer: c,
      acceptableAnswers: [c.toString()],
      format: 'integer',
      metadata: {
        operands: [a, b],
        operator: 'triplet_c',
        tag: 'formula-triplet',
        details: `Triplet (${a}, ${b}, ${c})`,
      },
    };
  } else {
    const askA = prng() < 0.5;
    const knownLeg = askA ? b : a;
    const missingLeg = askA ? a : b;

    return {
      id,
      categoryId: 'formulas',
      subType: 'formula_triplet_leg',
      displayKaTeX: `\\sqrt{${c}^2 - ${knownLeg}^2}`,
      plainTextPrompt: `√(${c}² - ${knownLeg}²) = ?`,
      expectedAnswer: missingLeg.toString(),
      numericAnswer: missingLeg,
      acceptableAnswers: [missingLeg.toString()],
      format: 'integer',
      metadata: {
        operands: [c, knownLeg],
        operator: 'triplet_leg',
        tag: 'formula-triplet',
        details: `Triplet (${a}, ${b}, ${c})`,
      },
    };
  }
}

export const FormulasGenerator: IQuestionGenerator<FormulasConfig> = {
  categoryId: 'formulas',
  name: 'Formula Practice',
  description: 'Algebraic identities (cubic, quadratic), Pythagorean triplets, squaring shortcuts & percentages.',
  defaultConfig: {
    categories: {
      diffSquares: true,
      nearHundred: true,
      squaringEndsIn5: true,
      percentageFraction: true,
      cubicIdentity: true,
      pythagoreanTriplets: true,
    },
  },
  generate(config: FormulasConfig, prng: PRNG = defaultPRNG): Question {
    const active: string[] = [];
    const cats = config.categories || {
      diffSquares: true,
      nearHundred: true,
      squaringEndsIn5: true,
      percentageFraction: true,
      cubicIdentity: true,
      pythagoreanTriplets: true,
    };

    if (cats.diffSquares) active.push('diffSquares');
    if (cats.nearHundred) active.push('nearHundred');
    if (cats.squaringEndsIn5) active.push('squaringEndsIn5');
    if (cats.percentageFraction) active.push('percentageFraction');
    const hasExplicitFalse = Object.values(cats).some((v) => v === false);
    if (cats.cubicIdentity === true || (cats.cubicIdentity === undefined && !hasExplicitFalse)) {
      active.push('cubicIdentity');
    }
    if (cats.pythagoreanTriplets === true || (cats.pythagoreanTriplets === undefined && !hasExplicitFalse)) {
      active.push('pythagoreanTriplets');
    }

    const chosen = active.length > 0 ? randomChoice(active, prng) : 'squaringEndsIn5';
    const id = `form_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    switch (chosen) {
      case 'pythagoreanTriplets': {
        return generatePythagoreanTripletQuestion(id, prng);
      }

      case 'cubicIdentity': {
        return generateCubicIdentityQuestion(id, prng);
      }

      case 'diffSquares': {
        const x = randomChoice([20, 30, 40, 50, 60, 70, 80], prng);
        const d = randomInt(1, 4, prng);
        const a = x - d;
        const b = x + d;
        const product = a * b;

        return {
          id,
          categoryId: 'formulas',
          subType: 'formula_diff_squares',
          displayKaTeX: `${a} \\times ${b}`,
          plainTextPrompt: `${a} × ${b} = ? [Hint: (${x}-${d})(${x}+${d})]`,
          expectedAnswer: product.toString(),
          numericAnswer: product,
          acceptableAnswers: [product.toString()],
          format: 'integer',
          metadata: {
            operands: [a, b],
            operator: '×',
            tag: 'formula-diff-squares',
            details: `(${x}-${d})(${x}+${d}) = ${x}^2 - ${d}^2 = ${x * x} - ${d * d} = ${product}`,
          },
        };
      }

      case 'nearHundred': {
        const d1 = randomInt(1, 8, prng);
        const d2 = randomInt(1, 8, prng);
        const a = 100 - d1;
        const b = 100 - d2;
        const product = a * b;

        return {
          id,
          categoryId: 'formulas',
          subType: 'formula_near_hundred',
          displayKaTeX: `${a} \\times ${b}`,
          plainTextPrompt: `${a} × ${b} = ? [Base 100 shortcut]`,
          expectedAnswer: product.toString(),
          numericAnswer: product,
          acceptableAnswers: [product.toString()],
          format: 'integer',
          metadata: {
            operands: [a, b],
            operator: '×',
            tag: 'formula-near-100',
            details: `(100-${d1})(100-${d2}) = 100*(100-${d1 + d2}) + ${d1 * d2} = ${product}`,
          },
        };
      }

      case 'squaringEndsIn5': {
        const t = randomInt(1, 9, prng);
        const num = t * 10 + 5;
        const sq = num * num;

        return {
          id,
          categoryId: 'formulas',
          subType: 'formula_square_five',
          displayKaTeX: `${num}^2`,
          plainTextPrompt: `${num}² = ? [Ends in 5 shortcut]`,
          expectedAnswer: sq.toString(),
          numericAnswer: sq,
          acceptableAnswers: [sq.toString()],
          format: 'integer',
          metadata: {
            operands: [num],
            operator: '^2',
            tag: 'formula-ends-5',
            details: `${t} × ${t + 1} = ${t * (t + 1)}, append 25 => ${sq}`,
          },
        };
      }

      case 'percentageFraction':
      default: {
        const presets = [
          { pct: '50%', fracDenom: 2 },
          { pct: '25%', fracDenom: 4 },
          { pct: '20%', fracDenom: 5 },
          { pct: '10%', fracDenom: 10 },
          { pct: '12.5%', fracDenom: 8 },
        ];
        const chosenFrac = randomChoice(presets, prng);
        const multiplier = randomInt(2, 20, prng);
        const targetNumber = chosenFrac.fracDenom * multiplier;
        const result = multiplier;

        return {
          id,
          categoryId: 'formulas',
          subType: 'formula_percentage',
          displayKaTeX: `${chosenFrac.pct} \\text{ of } ${targetNumber}`,
          plainTextPrompt: `${chosenFrac.pct} of ${targetNumber} = ?`,
          expectedAnswer: result.toString(),
          numericAnswer: result,
          acceptableAnswers: [result.toString()],
          format: 'integer',
          metadata: {
            operands: [targetNumber],
            operator: '%',
            tag: 'formula-percentage',
            details: `${targetNumber} ÷ ${chosenFrac.fracDenom} = ${result}`,
          },
        };
      }
    }
  },
};
