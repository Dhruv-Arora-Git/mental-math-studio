export type TrigBlockKind = 'formula' | 'shortcut' | 'strategy' | 'trap';

export interface TrigFormulaItem {
  label?: string;
  lhs: string;
  rhs?: string; // If omitted, render lhs as a standalone full KaTeX expression
  separator?: string;
}

export interface TrigContentBlock {
  id: string;
  kind: TrigBlockKind;
  title: string;
  subtitle?: string;
  formulas?: TrigFormulaItem[];
  bullets?: Array<{
    lead: string;
    text: string;
    math?: string;
  }>;
  note?: string;
}

export interface TrigExample {
  id: string;
  code: string;
  title: string;
  questionText?: string;
  questionMath?: string;
  steps: Array<{
    text?: string;
    math?: string;
  }>;
  answerMath: string;
}

export interface TrigTable {
  id: string;
  title: string;
  headers: string[];
  rows: string[][]; // Each cell is KaTeX math or plain text wrapped cleanly
  tip?: string;
}

export interface TrigSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  blocks: TrigContentBlock[];
  tables?: TrigTable[];
  examples: TrigExample[];
}

export const TRIG_SECTIONS: TrigSection[] = [
  // =========================================================================
  // SECTION 1
  // =========================================================================
  {
    id: 'sec_1',
    number: '01',
    title: 'Unit Circle, General Directions & Quadrant Signs',
    summary: 'Unit circle coordinates, bounds, negative angles, general axis angles, ASTC signs, and modulus/squaring traps.',
    blocks: [
      {
        id: 's1_unit_circle',
        kind: 'formula',
        title: 'Unit Circle Fundamentals',
        subtitle: 'Radius = 1 centred at origin (0, 0) for every real angle θ ∈ ℝ',
        formulas: [
          { label: 'Point on Unit Circle', lhs: 'P(\\theta)', rhs: '(\\cos\\theta,\\; \\sin\\theta)' },
          { label: 'Fundamental Bounds', lhs: '-1 \\le \\cos\\theta \\le 1,\\quad -1 \\le \\sin\\theta \\le 1\\;\\;(\\forall\\,\\theta \\in \\mathbb{R})' },
          { label: 'Even Functions (−θ)', lhs: '\\cos(-\\theta) = \\cos\\theta,\\quad \\sec(-\\theta) = \\sec\\theta' },
          { label: 'Odd Functions (−θ)', lhs: '\\sin(-\\theta) = -\\sin\\theta,\\quad \\csc(-\\theta) = -\\csc\\theta,\\quad \\tan(-\\theta) = -\\tan\\theta,\\quad \\cot(-\\theta) = -\\cot\\theta' },
        ],
      },
      {
        id: 's1_axis_eq',
        kind: 'formula',
        title: 'Essential Axis Equations (n ∈ ℤ)',
        subtitle: 'Reverse lookup for fast equation solving',
        formulas: [
          { lhs: '\\cos\\theta = 1', separator: '⇔', rhs: '\\theta = 2n\\pi' },
          { lhs: '\\cos\\theta = -1', separator: '⇔', rhs: '\\theta = (2n + 1)\\pi' },
          { lhs: '\\sin\\theta = 1', separator: '⇔', rhs: '\\theta = (4n + 1)\\frac{\\pi}{2}' },
          { lhs: '\\sin\\theta = -1', separator: '⇔', rhs: '\\theta = (4n + 3)\\frac{\\pi}{2} \\text{ or } (4n - 1)\\frac{\\pi}{2}' },
          { lhs: '\\sin\\theta = 0', separator: '⇔', rhs: '\\theta = n\\pi' },
          { lhs: '\\cos\\theta = 0', separator: '⇔', rhs: '\\theta = (2n + 1)\\frac{\\pi}{2}' },
          { lhs: '\\cos^2\\theta = 1', separator: '⇔', rhs: '\\theta = n\\pi' },
          { lhs: '\\sin^2\\theta = 1', separator: '⇔', rhs: '\\theta = (2n + 1)\\frac{\\pi}{2}' },
        ],
      },
      {
        id: 's1_traps',
        kind: 'trap',
        title: 'Critical Traps: Square Roots & Squaring Equations',
        bullets: [
          {
            lead: 'Modulus Trap:',
            text: 'Always use √(x²) = |x|, NOT x. Never cancel √(sin²x) to sin x without checking the quadrant sign.',
            math: '\\sqrt{\\sin^2 x} = |\\sin x|,\\quad \\sqrt{\\cos^2 x} = |\\cos x|,\\quad \\sqrt{\\tan^2 x} = |\\tan x|',
          },
          {
            lead: 'Extraneous Roots from Squaring:',
            text: 'Squaring A = B gives A² = B², which mixes solutions of A = B with unwanted solutions of A = −B. Always substitute back into the original unsquared equation.',
          },
        ],
      },
    ],
    tables: [
      {
        id: 't1_axes',
        title: 'Four General Axis Directions (n ∈ ℤ)',
        headers: ['Axis Direction', 'Coordinates', 'General Angle', 'cos θ', 'sin θ'],
        rows: [
          ['\\text{Positive } x\\text{-axis (Right)}', '(1,\\; 0)', '2n\\pi', '+1', '0'],
          ['\\text{Negative } x\\text{-axis (Left)}', '(-1,\\; 0)', '(2n+1)\\pi', '-1', '0'],
          ['\\text{Positive } y\\text{-axis (Up)}', '(0,\\; 1)', '(4n+1)\\frac{\\pi}{2}', '0', '+1'],
          ['\\text{Negative } y\\text{-axis (Down)}', '(0,\\; -1)', '(4n+3)\\frac{\\pi}{2}', '0', '-1'],
        ],
      },
      {
        id: 't1_astc',
        title: 'ASTC Quadrant Sign Rule (After School To College)',
        headers: ['Quadrant', 'Angle Range', 'Sign (x, y)', 'Positive Ratios'],
        rows: [
          ['\\text{Q1 (A)}', '(0,\\; \\frac{\\pi}{2})', '(+,\\; +)', '\\text{All 6 ratios}'],
          ['\\text{Q2 (S)}', '(\\frac{\\pi}{2},\\; \\pi)', '(-,\\; +)', '\\sin\\theta,\\; \\csc\\theta'],
          ['\\text{Q3 (T)}', '(\\pi,\\; \\frac{3\\pi}{2})', '(-,\\; -)', '\\tan\\theta,\\; \\cot\\theta'],
          ['\\text{Q4 (C)}', '(\\frac{3\\pi}{2},\\; 2\\pi)', '(+,\\; -)', '\\cos\\theta,\\; \\sec\\theta'],
        ],
      },
    ],
    examples: [
      {
        id: 'ex1_1',
        code: 'EX 1.1',
        title: 'Matching Bounded Expressions',
        questionText: 'Find the value of tan x if:',
        questionMath: '\\cos^2\\!\\left(\\frac{\\pi}{5}(\\cos x + 2\\sin x)\\right) - \\tan^2\\!\\left(8x^2 - x - \\frac{3}{2}\\right) = 1',
        steps: [
          {
            text: 'Move tan²(...) to the RHS:',
            math: '\\cos^2\\!\\left(\\frac{\\pi}{5}(\\cos x + 2\\sin x)\\right) = 1 + \\tan^2\\!\\left(8x^2 - x - \\frac{3}{2}\\right) = \\sec^2\\!\\left(8x^2 - x - \\frac{3}{2}\\right)',
          },
          {
            text: 'Since cos²α ≤ 1 and sec²β ≥ 1 always, equality holds only when BOTH sides equal 1:',
            math: '\\frac{\\pi}{5}(\\cos x + 2\\sin x) = n\\pi \\implies \\cos x + 2\\sin x = 5n',
          },
          {
            text: 'Bound |cos x + 2 sin x| ≤ √(1² + 2²) = √5 ≈ 2.236. The only multiple of 5 in [−√5, √5] is 0:',
            math: '\\cos x + 2\\sin x = 0 \\implies \\tan x = -\\frac{1}{2}',
          },
        ],
        answerMath: '\\tan x = -\\frac{1}{2}',
      },
      {
        id: 'ex1_2',
        code: 'EX 1.2',
        title: 'Quadrant-Wise Modulus Range',
        questionText: 'Find the minimum value (where defined) of:',
        questionMath: 'f(x) = \\frac{\\sin x}{\\sqrt{\\sin^2 x}} + \\frac{\\cos x}{\\sqrt{\\cos^2 x}} + \\frac{\\tan x}{\\sqrt{\\tan^2 x}} + \\frac{\\cot x}{\\sqrt{\\cot^2 x}}',
        steps: [
          {
            text: 'Rewrite using √(u²) = |u|:',
            math: 'f(x) = \\frac{\\sin x}{|\\sin x|} + \\frac{\\cos x}{|\\cos x|} + \\frac{\\tan x}{|\\tan x|} + \\frac{\\cot x}{|\\cot x|}',
          },
          {
            text: 'Check quadrant by quadrant (all four can never be −1 simultaneously): Q1: +1+1+1+1 = 4 · Q2: +1−1−1−1 = −2 · Q3: −1−1+1+1 = 0 · Q4: −1+1−1−1 = −2.',
          },
        ],
        answerMath: '\\text{Minimum} = -2 \\;(\\text{not } -4!)',
      },
      {
        id: 'ex1_3',
        code: 'EX 1.3',
        title: 'Extraneous Root Check in a cos θ + b sin θ = c',
        questionText: 'Given 4 cos θ + 5 sin θ = 1 with θ in Q4, find tan θ.',
        steps: [
          {
            text: 'Divide by cos θ and square to form a quadratic in tan θ:',
            math: '4 + 5\\tan\\theta = \\sec\\theta \\implies (4 + 5\\tan\\theta)^2 = 1 + \\tan^2\\theta \\implies 24\\tan^2\\theta + 40\\tan\\theta + 15 = 0',
          },
          {
            text: 'Solve quadratic: tan θ = (−10 ± √10)/12. Both roots are negative (matching Q4), so test in the unsquared equation 4 + 5 tan θ = sec θ (in Q4, sec θ > 0):',
          },
          {
            text: '• (−10 − √10)/12 ≈ −1.097 gives 4 + 5 tan θ ≈ −1.48 < 0 (Rejected!) · (−10 + √10)/12 ≈ −0.57 gives +1.15 > 0 (Accepted!).',
          },
        ],
        answerMath: '\\tan\\theta = \\frac{-10 + \\sqrt{10}}{12}',
      },
      {
        id: 'ex1_4',
        code: 'EX 1.4',
        title: 'Companion Square-and-Add Trick',
        questionText: 'If sin θ + 2 cos θ = 1, find 2 sin θ − cos θ = k.',
        steps: [
          {
            text: 'Square both equations and add; cross terms ±2ab sin θ cos θ cancel out completely:',
            math: '(a\\sin\\theta + b\\cos\\theta)^2 + (a\\cos\\theta - b\\sin\\theta)^2 = a^2 + b^2',
          },
          {
            math: '1^2 + k^2 = 1^2 + 2^2 = 5 \\implies k^2 = 4',
          },
        ],
        answerMath: 'k = \\pm 2',
      },
    ],
  },

  // =========================================================================
  // SECTION 2
  // =========================================================================
  {
    id: 'sec_2',
    number: '02',
    title: 'Allied Angles & High-Speed Shortcuts',
    summary: 'Axis-change rule, supplementary, super-supplementary, complementary pairing, and splitting large angles.',
    blocks: [
      {
        id: 's2_axis_rule',
        kind: 'formula',
        title: 'Axis-Change Transformation Rules',
        bullets: [
          {
            lead: 'Horizontal Axis (nπ ± θ, i.e. 180° ± θ, 360° ± θ):',
            text: 'Function stays the SAME (sin → sin, cos → cos, tan → tan). Sign depends on the quadrant of the original angle (treat θ as acute).',
          },
          {
            lead: 'Vertical Axis ((2n+1)π/2 ± θ, i.e. 90° ± θ, 270° ± θ):',
            text: 'Function changes to CO-FUNCTION (sin ↔ cos, tan ↔ cot, sec ↔ csc). Sign depends on the quadrant of the original function.',
          },
        ],
      },
      {
        id: 's2_shortcuts',
        kind: 'shortcut',
        title: 'Three High-Speed Angle Pairing Shortcuts',
        formulas: [
          { label: 'Supplementary (α + β = π)', lhs: '\\sin(\\pi - \\theta) = +\\sin\\theta,\\quad \\cos(\\pi - \\theta) = -\\cos\\theta,\\quad \\tan(\\pi - \\theta) = -\\tan\\theta' },
          { label: 'Super-Supplementary (π + θ)', lhs: '\\sin(\\pi + \\theta) = -\\sin\\theta,\\quad \\cos(\\pi + \\theta) = -\\cos\\theta,\\quad \\tan(\\pi + \\theta) = +\\tan\\theta' },
          { label: 'Complementary (α + β = 90°)', lhs: '\\sin\\alpha = \\cos\\beta,\\quad \\tan\\alpha = \\cot\\beta,\\quad \\sec\\alpha = \\csc\\beta' },
          { label: 'Complementary Sum of Squares', lhs: '\\alpha + \\beta = 90^\\circ', separator: '⇒', rhs: '\\sin^2\\alpha + \\sin^2\\beta = 1 \\quad\\text{and}\\quad \\cos^2\\alpha + \\cos^2\\beta = 1' },
        ],
      },
      {
        id: 's2_large_angles',
        kind: 'strategy',
        title: 'Splitting Large Angles (Degrees & Radians)',
        bullets: [
          {
            lead: 'In Degrees (e.g. sin 1050°):',
            text: 'Find the nearest multiple of 180° (here 5 × 180° = 900°):',
            math: '\\sin(900^\\circ + 150^\\circ) = -\\sin 150^\\circ \\text{ (Q3)} = -\\sin 30^\\circ = -\\frac{1}{2}',
          },
          {
            lead: 'In Radians (e.g. cos 7π/4, tan 22π/3):',
            text: 'Divide numerator by denominator to split around nearest integer multiple of π:',
            math: '\\cos\\!\\left(\\pi + \\frac{3\\pi}{4}\\right) = -\\cos\\frac{3\\pi}{4} = \\frac{1}{\\sqrt{2}},\\qquad \\tan\\!\\left(7\\pi + \\frac{\\pi}{3}\\right) = +\\tan\\frac{\\pi}{3} = \\sqrt{3}',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex2_1',
        code: 'EX 2.1',
        title: 'Long Cosine Sum Cancellation',
        questionMath: '\\cos 10^\\circ + \\cos 20^\\circ + \\cos 30^\\circ + \\cdots + \\cos 170^\\circ',
        steps: [
          { text: 'Pair supplementary angles: (cos 10° + cos 170°) = 0, (cos 20° + cos 160°) = 0, etc. Only the middle term cos 90° = 0 remains.' },
        ],
        answerMath: '0',
      },
      {
        id: 'ex2_2',
        code: 'EX 2.2',
        title: 'Cyclic Quadrilateral',
        questionText: 'If ABCD is a cyclic quadrilateral, find cos A + cos B + cos C + cos D.',
        steps: [
          { text: 'Opposite angles are supplementary: A + C = 180° and B + D = 180°. Thus cos A + cos C = 0 and cos B + cos D = 0.' },
        ],
        answerMath: '0',
      },
      {
        id: 'ex2_3',
        code: 'EX 2.3',
        title: 'Complementary Sum of Squares',
        questionMath: '\\sin^2 5^\\circ + \\sin^2 10^\\circ + \\sin^2 15^\\circ + \\cdots + \\sin^2 90^\\circ',
        steps: [
          { text: 'Pair (5°, 85°), (10°, 80°), ..., (40°, 50°): 8 complementary pairs, each summing to 1.' },
          { text: 'Remaining terms: sin² 45° = 1/2 and sin² 90° = 1.' },
          { math: '8 + \\frac{1}{2} + 1 = 9.5' },
        ],
        answerMath: '9.5',
      },
      {
        id: 'ex2_4',
        code: 'EX 2.4',
        title: 'Radian Sum Pairing',
        questionMath: '\\sin^2\\frac{\\pi}{8} + \\sin^2\\frac{3\\pi}{8} + \\sin^2\\frac{5\\pi}{8} + \\sin^2\\frac{7\\pi}{8}',
        steps: [
          {
            text: 'Check supplementary sums first: π/8 + 7π/8 = π (sin 7π/8 = sin π/8) and 3π/8 + 5π/8 = π (sin 5π/8 = sin 3π/8).',
            math: '2\\left(\\sin^2\\frac{\\pi}{8} + \\sin^2\\frac{3\\pi}{8}\\right) = 2 \\times 1 \\quad\\left(\\text{since } \\frac{\\pi}{8} + \\frac{3\\pi}{8} = \\frac{\\pi}{2}\\right)',
          },
        ],
        answerMath: '2',
      },
    ],
  },

  // =========================================================================
  // SECTION 3
  // =========================================================================
  {
    id: 'sec_3',
    number: '03',
    title: 'Standard & Special Angle Values + Graphs',
    summary: 'Complete 0°–360° reference table, high-frequency special angles (15°, 18°, 22.5°, 36°, 54°, 67.5°, 72°, 75°), and graph properties.',
    blocks: [
      {
        id: 's3_graphs',
        kind: 'formula',
        title: 'Trigonometric Graphs: Range, Zeros & Asymptotes',
        bullets: [
          { lead: 'y = sin x:', text: 'Range [−1, 1] · Zeros at x = nπ · Max +1 at π/2 + 2nπ, Min −1 at 3π/2 + 2nπ.' },
          { lead: 'y = cos x:', text: 'Range [−1, 1] · Zeros at x = (2n+1)π/2 · Max +1 at 2nπ, Min −1 at (2n+1)π.' },
          { lead: 'y = tan x:', text: 'Principal branch (−π/2, π/2) · Range ℝ · Zeros at nπ · Asymptotes at (2n+1)π/2.' },
          { lead: 'y = cot x:', text: 'Principal branch (0, π) · Range ℝ · Zeros at (2n+1)π/2 · Asymptotes at nπ.' },
        ],
      },
    ],
    tables: [
      {
        id: 't3_standard',
        title: 'Complete Standard Values Table (0° to 360°)',
        headers: ['Deg', 'Rad', 'sin θ', 'cos θ', 'tan θ', 'cot θ', 'sec θ'],
        rows: [
          ['0^\\circ', '0', '0', '1', '0', '\\text{N.D.}', '1'],
          ['30^\\circ', '\\frac{\\pi}{6}', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{1}{\\sqrt{3}}', '\\sqrt{3}', '\\frac{2}{\\sqrt{3}}'],
          ['45^\\circ', '\\frac{\\pi}{4}', '\\frac{1}{\\sqrt{2}}', '\\frac{1}{\\sqrt{2}}', '1', '1', '\\sqrt{2}'],
          ['60^\\circ', '\\frac{\\pi}{3}', '\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}', '\\sqrt{3}', '\\frac{1}{\\sqrt{3}}', '2'],
          ['90^\\circ', '\\frac{\\pi}{2}', '1', '0', '\\text{N.D.}', '0', '\\text{N.D.}'],
          ['120^\\circ', '\\frac{2\\pi}{3}', '\\frac{\\sqrt{3}}{2}', '-\\frac{1}{2}', '-\\sqrt{3}', '-\\frac{1}{\\sqrt{3}}', '-2'],
          ['135^\\circ', '\\frac{3\\pi}{4}', '\\frac{1}{\\sqrt{2}}', '-\\frac{1}{\\sqrt{2}}', '-1', '-1', '-\\sqrt{2}'],
          ['150^\\circ', '\\frac{5\\pi}{6}', '\\frac{1}{2}', '-\\frac{\\sqrt{3}}{2}', '-\\frac{1}{\\sqrt{3}}', '-\\sqrt{3}', '-\\frac{2}{\\sqrt{3}}'],
          ['180^\\circ', '\\pi', '0', '-1', '0', '\\text{N.D.}', '-1'],
          ['210^\\circ', '\\frac{7\\pi}{6}', '-\\frac{1}{2}', '-\\frac{\\sqrt{3}}{2}', '\\frac{1}{\\sqrt{3}}', '\\sqrt{3}', '-\\frac{2}{\\sqrt{3}}'],
          ['225^\\circ', '\\frac{5\\pi}{4}', '-\\frac{1}{\\sqrt{2}}', '-\\frac{1}{\\sqrt{2}}', '1', '1', '-\\sqrt{2}'],
          ['240^\\circ', '\\frac{4\\pi}{3}', '-\\frac{\\sqrt{3}}{2}', '-\\frac{1}{2}', '\\sqrt{3}', '\\frac{1}{\\sqrt{3}}', '-2'],
          ['270^\\circ', '\\frac{3\\pi}{2}', '-1', '0', '\\text{N.D.}', '0', '\\text{N.D.}'],
          ['300^\\circ', '\\frac{5\\pi}{3}', '-\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}', '-\\sqrt{3}', '-\\frac{1}{\\sqrt{3}}', '2'],
          ['315^\\circ', '\\frac{7\\pi}{4}', '-\\frac{1}{\\sqrt{2}}', '\\frac{1}{\\sqrt{2}}', '-1', '-1', '\\sqrt{2}'],
          ['330^\\circ', '\\frac{11\\pi}{6}', '-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{1}{\\sqrt{3}}', '-\\sqrt{3}', '\\frac{2}{\\sqrt{3}}'],
          ['360^\\circ', '2\\pi', '0', '1', '0', '\\text{N.D.}', '1'],
        ],
      },
      {
        id: 't3_special',
        title: 'Must-Memorize Special Angles (AAI ATC High-Frequency)',
        headers: ['Angle (θ)', 'sin θ', 'cos θ', 'tan θ'],
        rows: [
          ['15^\\circ\\;(\\frac{\\pi}{12})', '\\frac{\\sqrt{3}-1}{2\\sqrt{2}}', '\\frac{\\sqrt{3}+1}{2\\sqrt{2}}', '2 - \\sqrt{3}'],
          ['75^\\circ\\;(\\frac{5\\pi}{12})', '\\frac{\\sqrt{3}+1}{2\\sqrt{2}}', '\\frac{\\sqrt{3}-1}{2\\sqrt{2}}', '2 + \\sqrt{3}'],
          ['18^\\circ\\;(\\frac{\\pi}{10})', '\\frac{\\sqrt{5}-1}{4}', '\\frac{\\sqrt{10+2\\sqrt{5}}}{4}', '\\sqrt{\\frac{5-2\\sqrt{5}}{5}}'],
          ['36^\\circ\\;(\\frac{\\pi}{5})', '\\frac{\\sqrt{10-2\\sqrt{5}}}{4}', '\\frac{\\sqrt{5}+1}{4}', '\\sqrt{5-2\\sqrt{5}}'],
          ['54^\\circ\\;(\\frac{3\\pi}{10})', '\\frac{\\sqrt{5}+1}{4}', '\\frac{\\sqrt{10-2\\sqrt{5}}}{4}', '\\text{—}'],
          ['72^\\circ\\;(\\frac{2\\pi}{5})', '\\frac{\\sqrt{10+2\\sqrt{5}}}{4}', '\\frac{\\sqrt{5}-1}{4}', '\\text{—}'],
          ['22.5^\\circ\\;(\\frac{\\pi}{8})', '\\frac{\\sqrt{2-\\sqrt{2}}}{2}', '\\frac{\\sqrt{2+\\sqrt{2}}}{2}', '\\sqrt{2} - 1'],
          ['67.5^\\circ\\;(\\frac{3\\pi}{8})', '\\frac{\\sqrt{2+\\sqrt{2}}}{2}', '\\frac{\\sqrt{2-\\sqrt{2}}}{2}', '\\sqrt{2} + 1'],
        ],
        tip: 'Critical Memory Tip: Memorize sin 18° = cos 72° = (√5 − 1)/4 and cos 36° = sin 54° = (√5 + 1)/4 cold — 18° and 36° take too long to derive in the exam!',
      },
    ],
    examples: [
      {
        id: 'ex3_1',
        code: 'EX 3.1',
        title: 'Direct Use of 18° and 54°',
        questionMath: '\\tan 9^\\circ - \\tan 27^\\circ - \\tan 63^\\circ + \\tan 81^\\circ',
        steps: [
          {
            text: 'Group complementary angles and convert using tan α + cot α = 2 / sin 2α:',
            math: '(\\tan 9^\\circ + \\cot 9^\\circ) - (\\tan 27^\\circ + \\cot 27^\\circ) = \\frac{2}{\\sin 18^\\circ} - \\frac{2}{\\sin 54^\\circ}',
          },
          {
            math: '= \\frac{8}{\\sqrt{5}-1} - \\frac{8}{\\sqrt{5}+1} = \\frac{8(2)}{5 - 1}',
          },
        ],
        answerMath: '4',
      },
    ],
  },

  // =========================================================================
  // SECTION 4
  // =========================================================================
  {
    id: 'sec_4',
    number: '04',
    title: 'Compound Angles (A ± B and A + B + C)',
    summary: 'Addition/subtraction formulas, difference-of-squares, π/4 ± θ forms, 8 instant recognition patterns, and 45° pairing.',
    blocks: [
      {
        id: 's4_core',
        kind: 'formula',
        title: 'Addition & Subtraction Formulas',
        formulas: [
          { lhs: '\\sin(A \\pm B)', rhs: '\\sin A\\cos B \\pm \\cos A\\sin B' },
          { lhs: '\\cos(A \\pm B)', rhs: '\\cos A\\cos B \\mp \\sin A\\sin B' },
          { lhs: '\\tan(A + B)', rhs: '\\frac{\\tan A + \\tan B}{1 - \\tan A\\tan B}' },
          { lhs: '\\tan(A - B)', rhs: '\\frac{\\tan A - \\tan B}{1 + \\tan A\\tan B}' },
          { lhs: '\\cot(A + B)', rhs: '\\frac{\\cot A\\cot B - 1}{\\cot B + \\cot A}' },
          { lhs: '\\cot(A - B)', rhs: '\\frac{\\cot A\\cot B + 1}{\\cot B - \\cot A}' },
        ],
      },
      {
        id: 's4_derived',
        kind: 'formula',
        title: 'Difference-of-Squares & π/4 ± θ Forms',
        formulas: [
          { lhs: '\\sin(A + B)\\sin(A - B)', rhs: '\\sin^2 A - \\sin^2 B = \\cos^2 B - \\cos^2 A' },
          { lhs: '\\cos(A + B)\\cos(A - B)', rhs: '\\cos^2 A - \\sin^2 B = \\cos^2 B - \\sin^2 A' },
          { lhs: '\\tan\\!\\left(\\frac{\\pi}{4} + \\theta\\right)', rhs: '\\frac{1 + \\tan\\theta}{1 - \\tan\\theta} = \\frac{\\cos\\theta + \\sin\\theta}{\\cos\\theta - \\sin\\theta}' },
          { lhs: '\\tan\\!\\left(\\frac{\\pi}{4} - \\theta\\right)', rhs: '\\frac{1 - \\tan\\theta}{1 + \\tan\\theta} = \\frac{\\cos\\theta - \\sin\\theta}{\\cos\\theta + \\sin\\theta}' },
        ],
        note: 'Memory tip: In cos(A+B)cos(A−B) = cos²A − sin²B, cos² always comes first!',
      },
      {
        id: 's4_patterns',
        kind: 'shortcut',
        title: '8 High-Speed Recognition Patterns',
        formulas: [
          { lhs: '(\\cos\\alpha + \\cos\\beta)^2 + (\\sin\\alpha + \\sin\\beta)^2', rhs: '2 + 2\\cos(\\alpha - \\beta)' },
          { lhs: '(\\cos\\alpha - \\cos\\beta)^2 + (\\sin\\alpha - \\sin\\beta)^2', rhs: '2 - 2\\cos(\\alpha - \\beta)' },
          { lhs: '(1 + \\tan A\\tan B)\\cos A\\cos B', rhs: '\\cos(A - B)' },
          { lhs: '(1 - \\tan A\\tan B)\\cos A\\cos B', rhs: '\\cos(A + B)' },
          { lhs: '(\\tan A \\pm \\cot B)\\cos A\\sin B', rhs: '\\mp\\cos(A \\pm B)' },
          { lhs: '\\frac{\\tan x + \\tan y}{\\tan x - \\tan y}', rhs: '\\frac{\\sin(x + y)}{\\sin(x - y)}' },
          { lhs: '\\frac{\\cot x + \\cot y}{\\cot x - \\cot y}', rhs: '-\\frac{\\sin(x + y)}{\\sin(x - y)}' },
          { lhs: '\\tan(A + B) - \\tan A - \\tan B', rhs: '\\tan A\\tan B\\tan(A + B)' },
        ],
      },
      {
        id: 's4_45_three',
        kind: 'shortcut',
        title: '45° Pairing Trick & Three-Angle Compound (A + B + C)',
        formulas: [
          { label: '45° Pairing (+)', lhs: 'A + B = 45^\\circ', separator: '⇒', rhs: '(1 + \\tan A)(1 + \\tan B) = 2' },
          { label: '45° Pairing (−)', lhs: 'A - B = 45^\\circ', separator: '⇒', rhs: '(1 + \\tan A)(1 - \\tan B) = 2' },
          { label: '3-Angle Notation', lhs: 'S_1 = \\sum\\tan A,\\quad S_2 = \\sum\\tan A\\tan B,\\quad S_3 = \\tan A\\tan B\\tan C' },
          { lhs: '\\tan(A + B + C)', rhs: '\\frac{S_1 - S_3}{1 - S_2}' },
          { lhs: '\\sin(A + B + C)', rhs: '\\cos A\\cos B\\cos C\\,(S_1 - S_3)' },
          { lhs: '\\cos(A + B + C)', rhs: '\\cos A\\cos B\\cos C\\,(1 - S_2)' },
        ],
      },
    ],
    examples: [
      {
        id: 'ex4_1',
        code: 'EX 4.1',
        title: 'Telescoping 45° Pairing',
        questionMath: '(1 + \\tan 1^\\circ)(1 + \\tan 2^\\circ)(1 + \\tan 3^\\circ)\\cdots(1 + \\tan 45^\\circ)',
        steps: [
          { text: 'Pair (1°, 44°), (2°, 43°), ..., (22°, 23°): 22 pairs, each equal to 2.' },
          { text: 'The remaining term is (1 + tan 45°) = 1 + 1 = 2.' },
          { math: '2^{22} \\times 2 = 2^{23}' },
        ],
        answerMath: '2^{23}',
      },
      {
        id: 'ex4_2',
        code: 'EX 4.2',
        title: 'Angle-Relation Tangent Trick',
        questionText: 'Express tan 13A − tan 9A − tan 4A as a product.',
        steps: [
          {
            text: 'Notice 13A = 9A + 4A. Apply tan on both sides:',
            math: '\\tan 13A = \\frac{\\tan 9A + \\tan 4A}{1 - \\tan 9A\\tan 4A}',
          },
        ],
        answerMath: '\\tan 13A\\tan 9A\\tan 4A',
      },
      {
        id: 'ex4_3',
        code: 'EX 4.3',
        title: 'Componendo & Dividendo Strategy',
        questionText: 'If tan A = x tan B, find sin(A − B) / sin(A + B).',
        steps: [
          {
            text: 'Rewrite as sin/cos ratio and apply Componendo & Dividendo:',
            math: '\\frac{\\tan A}{\\tan B} = \\frac{x}{1} \\implies \\frac{\\sin A\\cos B}{\\cos A\\sin B} = \\frac{x}{1} \\implies \\frac{\\sin A\\cos B - \\cos A\\sin B}{\\sin A\\cos B + \\cos A\\sin B} = \\frac{x - 1}{x + 1}',
          },
        ],
        answerMath: '\\frac{\\sin(A - B)}{\\sin(A + B)} = \\frac{x - 1}{x + 1}',
      },
    ],
  },

  // =========================================================================
  // SECTION 5
  // =========================================================================
  {
    id: 'sec_5',
    number: '05',
    title: 'Multiple & Submultiple Angles (2θ, θ/2, 3θ)',
    summary: 'Double-angle, half-angle rearrangements, tan ± cot shortcuts, triple-angle formulas, and 3 methods for a cos θ + b sin θ = c.',
    blocks: [
      {
        id: 's5_double',
        kind: 'formula',
        title: 'Double-Angle Identities (2θ in terms of θ)',
        formulas: [
          { lhs: '\\sin 2\\theta', rhs: '2\\sin\\theta\\cos\\theta = \\frac{2\\tan\\theta}{1 + \\tan^2\\theta}' },
          { lhs: '\\cos 2\\theta', rhs: '\\cos^2\\theta - \\sin^2\\theta = 2\\cos^2\\theta - 1 = 1 - 2\\sin^2\\theta = \\frac{1 - \\tan^2\\theta}{1 + \\tan^2\\theta}' },
          { lhs: '\\tan 2\\theta', rhs: '\\frac{2\\tan\\theta}{1 - \\tan^2\\theta}' },
        ],
      },
      {
        id: 's5_rearrange',
        kind: 'shortcut',
        title: 'Most Useful Rearrangements & tan ± cot Shortcuts',
        formulas: [
          { lhs: '1 + \\cos 2\\theta', rhs: '2\\cos^2\\theta' },
          { lhs: '1 - \\cos 2\\theta', rhs: '2\\sin^2\\theta' },
          { lhs: '\\frac{1 - \\cos 2\\theta}{1 + \\cos 2\\theta}', rhs: '\\tan^2\\theta' },
          { lhs: '\\tan\\theta', rhs: '\\frac{1 - \\cos 2\\theta}{\\sin 2\\theta} = \\frac{\\sin 2\\theta}{1 + \\cos 2\\theta}' },
          { lhs: '1 \\pm \\sin 2\\theta', rhs: '(\\cos\\theta \\pm \\sin\\theta)^2' },
          { lhs: '\\cot\\alpha + \\tan\\alpha', rhs: '\\frac{2}{\\sin 2\\alpha} = 2\\csc 2\\alpha' },
          { lhs: '\\cot\\alpha - \\tan\\alpha', rhs: '2\\cot 2\\alpha' },
        ],
        note: 'Rule of Thumb: 1 + cos(angle) → 2 cos²(half angle); 1 − cos(angle) → 2 sin²(half angle).',
      },
      {
        id: 's5_triple',
        kind: 'formula',
        title: 'Triple-Angle Identities (3θ)',
        formulas: [
          { lhs: '\\sin 3\\theta', rhs: '3\\sin\\theta - 4\\sin^3\\theta = \\sin\\theta(4\\cos^2\\theta - 1)' },
          { lhs: '\\cos 3\\theta', rhs: '4\\cos^3\\theta - 3\\cos\\theta = \\cos\\theta(1 - 4\\sin^2\\theta)' },
          { lhs: '\\tan 3\\theta', rhs: '\\frac{3\\tan\\theta - \\tan^3\\theta}{1 - 3\\tan^2\\theta}' },
        ],
      },
      {
        id: 's5_strategy',
        kind: 'strategy',
        title: 'Three Standard Methods for a cos θ + b sin θ = c',
        bullets: [
          { lead: '1. Divide by cos θ and Square:', text: 'Gives a quadratic in tan θ. (Must check for extraneous roots!)' },
          { lead: '2. Isolate one term and Square:', text: 'a cos θ = c − b sin θ ⇒ quadratic in sin θ. (Check extraneous roots!)' },
          {
            lead: '3. Half-Angle Substitution (t = tan(θ/2)):',
            text: 'Replace cos θ = (1−t²)/(1+t²) and sin θ = 2t/(1+t²). Best when asked for tan((θ₁+θ₂)/2):',
            math: '(a + c)t^2 - 2bt + (c - a) = 0',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex5_1',
        code: 'EX 5.1',
        title: 'Rapid 1 ± cos Reduction',
        questionMath: '\\frac{1 - \\cos 2\\theta}{\\sin 2\\theta} \\quad\\text{and}\\quad \\frac{1 + \\cos 4\\theta}{\\sin 4\\theta}',
        steps: [
          {
            math: '\\frac{1 - \\cos 2\\theta}{\\sin 2\\theta} = \\frac{2\\sin^2\\theta}{2\\sin\\theta\\cos\\theta} = \\tan\\theta,\\qquad \\frac{1 + \\cos 4\\theta}{\\sin 4\\theta} = \\frac{2\\cos^2 2\\theta}{2\\sin 2\\theta\\cos 2\\theta} = \\cot 2\\theta',
          },
        ],
        answerMath: '\\tan\\theta,\\; \\cot 2\\theta',
      },
      {
        id: 'ex5_2',
        code: 'EX 5.2',
        title: 'Telescoping cot − tan Chain',
        questionText: 'Prove tan θ + 2 tan 2θ + 4 tan 4θ + 8 cot 8θ = cot θ.',
        steps: [
          {
            text: 'Move tan θ to RHS and repeatedly apply cot α − tan α = 2 cot 2α:',
            math: '\\cot\\theta - \\tan\\theta = 2\\cot 2\\theta \\implies 2\\cot 2\\theta - 2\\tan 2\\theta = 4\\cot 4\\theta \\implies 4\\cot 4\\theta - 4\\tan 4\\theta = 8\\cot 8\\theta',
          },
        ],
        answerMath: '\\text{Proved: } = \\cot\\theta',
      },
      {
        id: 'ex5_3',
        code: 'EX 5.3',
        title: '√3 csc 20° − sec 20°',
        questionMath: '\\sqrt{3}\\csc 20^\\circ - \\sec 20^\\circ',
        steps: [
          {
            text: 'Convert to sin/cos and factor 2 in numerator and denominator:',
            math: '\\frac{\\sqrt{3}\\cos 20^\\circ - \\sin 20^\\circ}{\\sin 20^\\circ\\cos 20^\\circ} = \\frac{4\\left(\\frac{\\sqrt{3}}{2}\\cos 20^\\circ - \\frac{1}{2}\\sin 20^\\circ\\right)}{\\sin 40^\\circ} = \\frac{4\\sin(60^\\circ - 20^\\circ)}{\\sin 40^\\circ}',
          },
        ],
        answerMath: '4',
      },
      {
        id: 'ex5_4',
        code: 'EX 5.4',
        title: 'Triple-Angle Telescoping Product',
        questionMath: '36\\,(4\\cos^2 9^\\circ - 1)(4\\cos^2 27^\\circ - 1)(4\\cos^2 81^\\circ - 1)(4\\cos^2 243^\\circ - 1)',
        steps: [
          {
            text: 'Use sin θ (4 cos²θ − 1) = sin 3θ ⇒ 4 cos²θ − 1 = sin 3θ / sin θ:',
            math: '36 \\cdot \\frac{\\sin 27^\\circ}{\\sin 9^\\circ} \\cdot \\frac{\\sin 81^\\circ}{\\sin 27^\\circ} \\cdot \\frac{\\sin 243^\\circ}{\\sin 81^\\circ} \\cdot \\frac{\\sin 729^\\circ}{\\sin 243^\\circ} = 36 \\cdot \\frac{\\sin 729^\\circ}{\\sin 9^\\circ}',
          },
          { text: 'Since 729° = 720° + 9°, sin 729° = sin 9°.' },
        ],
        answerMath: '36',
      },
    ],
  },

  // =========================================================================
  // SECTION 6
  // =========================================================================
  {
    id: 'sec_6',
    number: '06',
    title: 'Transformation Formulas (C–D & Product-to-Sum)',
    summary: 'Sum/Difference to Product (C–D), Product to Sum/Difference, mixed-function trap, and 4-term pairing.',
    blocks: [
      {
        id: 's6_cd',
        kind: 'formula',
        title: 'Sum / Difference → Product (C–D Formulas)',
        formulas: [
          { lhs: '\\sin C + \\sin D', rhs: '2\\sin\\!\\left(\\frac{C+D}{2}\\right)\\cos\\!\\left(\\frac{C-D}{2}\\right)' },
          { lhs: '\\sin C - \\sin D', rhs: '2\\cos\\!\\left(\\frac{C+D}{2}\\right)\\sin\\!\\left(\\frac{C-D}{2}\\right)' },
          { lhs: '\\cos C + \\cos D', rhs: '2\\cos\\!\\left(\\frac{C+D}{2}\\right)\\cos\\!\\left(\\frac{C-D}{2}\\right)' },
          { lhs: '\\cos C - \\cos D', rhs: '-2\\sin\\!\\left(\\frac{C+D}{2}\\right)\\sin\\!\\left(\\frac{C-D}{2}\\right) = 2\\sin\\!\\left(\\frac{C+D}{2}\\right)\\sin\\!\\left(\\frac{D-C}{2}\\right)' },
        ],
      },
      {
        id: 's6_p2s',
        kind: 'formula',
        title: 'Product → Sum / Difference',
        formulas: [
          { lhs: '2\\sin A\\cos B', rhs: '\\sin(A + B) + \\sin(A - B)' },
          { lhs: '2\\cos A\\sin B', rhs: '\\sin(A + B) - \\sin(A - B)' },
          { lhs: '2\\cos A\\cos B', rhs: '\\cos(A + B) + \\cos(A - B)' },
          { lhs: '2\\sin A\\sin B', rhs: '\\cos(A - B) - \\cos(A + B)' },
        ],
      },
      {
        id: 's6_trap_strategy',
        kind: 'trap',
        title: 'Mixed-Function Trap & 4-Term Pairing Strategy',
        bullets: [
          {
            lead: 'Mixed-Function Trap (cos C − sin D):',
            text: 'There is NO C–D formula for mixed functions like cos 18° − sin 18°. Fix: first convert one using complementary angles (sin 18° = cos 72°), then apply C–D.',
          },
          {
            lead: 'Pairing 4-Term Sums (sin x + sin 3x + sin 5x + sin 7x):',
            text: 'Pair angles whose (C+D)/2 matches another pair: (x, 7x) and (3x, 5x) both have (C+D)/2 = 4x, then factor out sin 4x.',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex6_1',
        code: 'EX 6.1',
        title: 'Standard 3-Term Cancellation',
        questionMath: '\\sin 50^\\circ - \\sin 70^\\circ + \\sin 10^\\circ',
        steps: [
          {
            text: 'Pair sin 50° − sin 70°:',
            math: '2\\cos 60^\\circ\\sin(-10^\\circ) + \\sin 10^\\circ = 2\\left(\\frac{1}{2}\\right)(-\\sin 10^\\circ) + \\sin 10^\\circ',
          },
        ],
        answerMath: '0',
      },
      {
        id: 'ex6_2',
        code: 'EX 6.2',
        title: 'Finding sin(α + β) from Sums',
        questionText: 'If sin α + sin β = 1/3 and cos α + cos β = 1/4, find sin(α + β).',
        steps: [
          {
            text: 'Apply C–D to both equations and divide:',
            math: '\\frac{2\\sin\\frac{\\alpha+\\beta}{2}\\cos\\frac{\\alpha-\\beta}{2}}{2\\cos\\frac{\\alpha+\\beta}{2}\\cos\\frac{\\alpha-\\beta}{2}} = \\frac{1/3}{1/4} \\implies \\tan\\left(\\frac{\\alpha+\\beta}{2}\\right) = \\frac{4}{3}',
          },
          {
            text: 'Use sin 2θ = 2 tan θ / (1 + tan²θ):',
            math: '\\sin(\\alpha + \\beta) = \\frac{2(4/3)}{1 + 16/9}',
          },
        ],
        answerMath: '\\frac{24}{25}',
      },
    ],
  },

  // =========================================================================
  // SECTION 7
  // =========================================================================
  {
    id: 'sec_7',
    number: '07',
    title: 'Product & AP Series Shortcuts (High-Yield)',
    summary: '60° ± θ three-term products, doubling-angle cosine product series, and sin/cos AP summation.',
    blocks: [
      {
        id: 's7_60',
        kind: 'shortcut',
        title: 'Three-Term 60° ± θ Product Shortcuts',
        formulas: [
          { lhs: '\\sin\\theta\\sin(60^\\circ - \\theta)\\sin(60^\\circ + \\theta)', rhs: '\\frac{1}{4}\\sin 3\\theta' },
          { lhs: '\\cos\\theta\\cos(60^\\circ - \\theta)\\cos(60^\\circ + \\theta)', rhs: '\\frac{1}{4}\\cos 3\\theta' },
          { lhs: '\\tan\\theta\\tan(60^\\circ - \\theta)\\tan(60^\\circ + \\theta)', rhs: '\\tan 3\\theta' },
        ],
      },
      {
        id: 's7_doubling',
        kind: 'formula',
        title: 'Doubling-Angle Cosine Product Series',
        subtitle: 'For n terms where each angle doubles (θ, 2θ, 4θ, ..., 2ⁿ⁻¹θ)',
        formulas: [
          { lhs: '\\cos\\theta\\cos 2\\theta\\cos 4\\theta\\cdots\\cos(2^{n-1}\\theta)', rhs: '\\frac{\\sin(2^n\\theta)}{2^n\\sin\\theta}' },
        ],
        note: 'Important: n is strictly the number of terms in the product, and θ is the smallest angle.',
      },
      {
        id: 's7_ap',
        kind: 'formula',
        title: 'Trigonometric AP Series (Angles a, a+d, ..., n terms)',
        formulas: [
          { lhs: '\\sum_{k=0}^{n-1}\\sin(a + kd)', rhs: '\\frac{\\sin\\left(\\frac{nd}{2}\\right)}{\\sin\\left(\\frac{d}{2}\\right)}\\cdot\\sin\\left(a + \\frac{n-1}{2}d\\right)' },
          { lhs: '\\sum_{k=0}^{n-1}\\cos(a + kd)', rhs: '\\frac{\\sin\\left(\\frac{nd}{2}\\right)}{\\sin\\left(\\frac{d}{2}\\right)}\\cdot\\cos\\left(a + \\frac{n-1}{2}d\\right)' },
        ],
        note: 'Memory Tip: Leading fraction sin(nd/2)/sin(d/2) multiplied by sin or cos of the average of first and last angles!',
      },
    ],
    examples: [
      {
        id: 'ex7_1',
        code: 'EX 7.1',
        title: '60° ± θ Product',
        questionMath: '\\sin 10^\\circ\\sin 50^\\circ\\sin 70^\\circ \\quad\\text{and}\\quad \\cos 10^\\circ\\cos 50^\\circ\\cos 70^\\circ',
        steps: [
          {
            text: 'Use θ = 10° (60° − 10° = 50°, 60° + 10° = 70°):',
            math: '\\sin 10^\\circ\\sin 50^\\circ\\sin 70^\\circ = \\frac{1}{4}\\sin 30^\\circ = \\frac{1}{8},\\qquad \\cos 10^\\circ\\cos 50^\\circ\\cos 70^\\circ = \\frac{1}{4}\\cos 30^\\circ = \\frac{\\sqrt{3}}{8}',
          },
        ],
        answerMath: '\\frac{1}{8},\\; \\frac{\\sqrt{3}}{8}',
      },
      {
        id: 'ex7_2',
        code: 'EX 7.2',
        title: 'Radian Cosine Product with Supplementary Adjustment',
        questionMath: '\\cos\\frac{2\\pi}{15}\\cos\\frac{4\\pi}{15}\\cos\\frac{8\\pi}{15}\\cos\\frac{14\\pi}{15}',
        steps: [
          {
            text: 'Note cos(14π/15) = −cos(π/15) (supplementary!). Rearrange from θ = π/15 with n = 4:',
            math: '-\\cos\\frac{\\pi}{15}\\cos\\frac{2\\pi}{15}\\cos\\frac{4\\pi}{15}\\cos\\frac{8\\pi}{15} = -\\frac{\\sin(16\\pi/15)}{16\\sin(\\pi/15)}',
          },
          {
            text: 'Since 16π/15 = π + π/15 (super-supplementary), sin(16π/15) = −sin(π/15):',
            math: '-\\frac{-\\sin(\\pi/15)}{16\\sin(\\pi/15)}',
          },
        ],
        answerMath: '\\frac{1}{16}',
      },
      {
        id: 'ex7_3',
        code: 'EX 7.3',
        title: 'Cosine AP Series',
        questionMath: '\\cos\\frac{\\pi}{7} + \\cos\\frac{3\\pi}{7} + \\cos\\frac{5\\pi}{7}',
        steps: [
          {
            text: 'Here a = π/7, d = 2π/7, n = 3:',
            math: '\\frac{\\sin\\left(\\frac{3\\pi}{7}\\right)}{\\sin\\left(\\frac{\\pi}{7}\\right)}\\cos\\left(\\frac{\\pi}{7} + \\frac{2\\pi}{7}\\right) = \\frac{\\sin\\frac{3\\pi}{7}\\cos\\frac{3\\pi}{7}}{\\sin\\frac{\\pi}{7}} = \\frac{\\sin\\frac{6\\pi}{7}}{2\\sin\\frac{\\pi}{7}}',
          },
          { text: 'Since sin(6π/7) = sin(π/7), they cancel.' },
        ],
        answerMath: '\\frac{1}{2}',
      },
    ],
  },

  // =========================================================================
  // SECTION 8
  // =========================================================================
  {
    id: 'sec_8',
    number: '08',
    title: 'Range, Maximum & Minimum Values',
    summary: 'Linear combinations, quadratic trig functions, sinⁿθ + cosⁿθ bounds, and modulus/squaring/angle traps.',
    blocks: [
      {
        id: 's8_categories',
        kind: 'strategy',
        title: 'All 3 Range / Max–Min Categories',
        formulas: [
          { label: '1. Linear Combination (same angle θ)', lhs: 'c - \\sqrt{a^2 + b^2} \\le a\\sin\\theta + b\\cos\\theta + c \\le c + \\sqrt{a^2 + b^2}' },
          { label: '3. sinⁿθ + cosⁿθ on [0, π/2]', lhs: '\\theta = 0 \\implies 1,\\qquad \\theta = \\frac{\\pi}{4} \\implies 2^{1 - n/2}' },
        ],
        bullets: [
          {
            lead: '2. Quadratic in sin θ or cos θ:',
            text: 'Substitute t = sin θ (or cos θ) ∈ [−1, 1] for f(t) = At² + Bt + C. Compute vertex t₀ = −B/(2A). Evaluate f(−1), f(1), and f(t₀) ONLY if t₀ ∈ [−1, 1].',
          },
        ],
      },
      {
        id: 's8_traps',
        kind: 'trap',
        title: 'Range Traps: Modulus, Squaring & Different Angles',
        bullets: [
          { lead: 'Modulus Trap:', text: 'If u ∈ [−13, 13], then |u| ∈ [0, 13], NOT [13, 13] or [−13, 13]!' },
          { lead: 'Squaring Trap:', text: 'If u ∈ [−√10, √10], then u² ∈ [0, 10].' },
          { lead: 'Different Angles Trap:', text: 'Never apply √(a² + b²) when angles differ (e.g. θ and θ + π/6). Expand using compound-angle formulas first to combine into a single θ.' },
        ],
      },
    ],
    examples: [
      {
        id: 'ex8_1',
        code: 'EX 8.1',
        title: 'Modulus and Squaring Range',
        questionText: 'Find the range of (a) |5 cos θ − 12 sin θ| + 12 and (b) (cos θ + 3 sin θ)² − 2.',
        steps: [
          { text: '(a) 5 cos θ − 12 sin θ ∈ [−13, 13] ⇒ |5 cos θ − 12 sin θ| ∈ [0, 13] ⇒ adding 12 gives [12, 25].' },
          { text: '(b) cos θ + 3 sin θ ∈ [−√10, √10] ⇒ (cos θ + 3 sin θ)² ∈ [0, 10] ⇒ subtracting 2 gives [−2, 8].' },
        ],
        answerMath: '\\text{(a) } [12,\\; 25],\\quad \\text{(b) } [-2,\\; 8]',
      },
      {
        id: 'ex8_2',
        code: 'EX 8.2',
        title: 'Quadratic Range',
        questionText: 'Find the range of 3 cos²θ + 2 cos θ − 1.',
        steps: [
          { text: 'Put t = cos θ ∈ [−1, 1], so f(t) = 3t² + 2t − 1. Vertex: t₀ = −2/6 = −1/3 ∈ [−1, 1] (included!).' },
          { math: 'f(-1) = 0,\\quad f(1) = 4,\\quad f(-1/3) = \\frac{1}{3} - \\frac{2}{3} - 1 = -\\frac{4}{3}' },
        ],
        answerMath: '\\left[-\\frac{4}{3},\\; 4\\right]',
      },
    ],
  },

  // =========================================================================
  // SECTION 9
  // =========================================================================
  {
    id: 'sec_9',
    number: '09',
    title: 'Conditional Identities (△ABC: A + B + C = π)',
    summary: 'All 8 standard triangle identities for A + B + C = π and angle deduction.',
    blocks: [
      {
        id: 's9_triangle',
        kind: 'formula',
        title: 'Standard Triangle Identities (A + B + C = π)',
        formulas: [
          { lhs: '\\sin A + \\sin B + \\sin C', rhs: '4\\cos\\frac{A}{2}\\cos\\frac{B}{2}\\cos\\frac{C}{2}' },
          { lhs: '\\cos A + \\cos B + \\cos C', rhs: '1 + 4\\sin\\frac{A}{2}\\sin\\frac{B}{2}\\sin\\frac{C}{2}' },
          { lhs: '\\sin 2A + \\sin 2B + \\sin 2C', rhs: '4\\sin A\\sin B\\sin C' },
          { lhs: '\\cos 2A + \\cos 2B + \\cos 2C', rhs: '-1 - 4\\cos A\\cos B\\cos C' },
          { lhs: '\\tan A + \\tan B + \\tan C', rhs: '\\tan A\\tan B\\tan C' },
          { lhs: '\\cot A\\cot B + \\cot B\\cot C + \\cot C\\cot A', rhs: '1' },
          { lhs: '\\tan\\frac{A}{2}\\tan\\frac{B}{2} + \\tan\\frac{B}{2}\\tan\\frac{C}{2} + \\tan\\frac{C}{2}\\tan\\frac{A}{2}', rhs: '1' },
          { lhs: '\\cot\\frac{A}{2} + \\cot\\frac{B}{2} + \\cot\\frac{C}{2}', rhs: '\\cot\\frac{A}{2}\\cot\\frac{B}{2}\\cot\\frac{C}{2}' },
        ],
      },
    ],
    examples: [
      {
        id: 'ex9_1',
        code: 'EX 9.1',
        title: 'Triangle Angle Deduction',
        questionText: 'In △ABC, if cos 3A + cos 3B + cos 3C = 1, find one guaranteed angle of the triangle.',
        steps: [
          {
            text: 'Pair the first two terms and rewrite cos 3C = 1 − 2 sin²(3C/2):',
            math: '2\\cos\\frac{3(A+B)}{2}\\cos\\frac{3(A-B)}{2} + 1 - 2\\sin^2\\frac{3C}{2} = 1',
          },
          {
            text: 'Since 3C/2 = 3π/2 − 3(A+B)/2, we have sin²(3C/2) = cos²(3(A+B)/2). Factor out 2 cos(3(A+B)/2):',
            math: '-4\\sin\\frac{3A}{2}\\sin\\frac{3B}{2}\\sin\\frac{3C}{2} = 0',
          },
          { text: 'At least one of 3A/2, 3B/2, 3C/2 equals nπ. With 0 < A, B, C < π, n = 1 gives 2π/3 (120°).' },
        ],
        answerMath: '\\frac{2\\pi}{3} \\; (120^\\circ)',
      },
    ],
  },

  // =========================================================================
  // SECTION 10
  // =========================================================================
  {
    id: 'sec_10',
    number: '10',
    title: 'Quick-Revision Cheat Sheet',
    summary: 'Last-minute high-yield revision summary across axis equations, shortcuts, double/triple angles, products, AP series, and range.',
    blocks: [
      {
        id: 's10_1',
        kind: 'formula',
        title: '1. General Directions & Axis Equations (n ∈ ℤ)',
        formulas: [
          { lhs: '\\cos\\theta = 1', separator: '⇔', rhs: '\\theta = 2n\\pi' },
          { lhs: '\\cos\\theta = -1', separator: '⇔', rhs: '\\theta = (2n+1)\\pi' },
          { lhs: '\\sin\\theta = 1', separator: '⇔', rhs: '\\theta = (4n+1)\\frac{\\pi}{2}' },
          { lhs: '\\sin\\theta = -1', separator: '⇔', rhs: '\\theta = (4n+3)\\frac{\\pi}{2}' },
          { lhs: '\\sin\\theta = 0', separator: '⇔', rhs: '\\theta = n\\pi' },
          { lhs: '\\cos\\theta = 0', separator: '⇔', rhs: '\\theta = (2n+1)\\frac{\\pi}{2}' },
          { lhs: '\\cos^2\\theta = 1', separator: '⇔', rhs: '\\theta = n\\pi' },
          { lhs: '\\sin^2\\theta = 1', separator: '⇔', rhs: '\\theta = (2n+1)\\frac{\\pi}{2}' },
        ],
      },
      {
        id: 's10_2',
        kind: 'shortcut',
        title: '2. Allied Angles & Special Values',
        formulas: [
          { label: 'Supplementary (α + β = π)', lhs: '\\sin\\alpha = \\sin\\beta,\\quad \\cos\\alpha = -\\cos\\beta,\\quad \\tan\\alpha = -\\tan\\beta' },
          { label: 'Super-Supplementary (β = π + α)', lhs: '\\sin\\beta = -\\sin\\alpha,\\quad \\cos\\beta = -\\cos\\alpha,\\quad \\tan\\beta = +\\tan\\alpha' },
          { label: 'Complementary (α + β = π/2)', lhs: '\\sin^2\\alpha + \\sin^2\\beta = 1,\\quad \\cos^2\\alpha + \\cos^2\\beta = 1' },
          { label: '18° & 36° Anchors', lhs: '\\sin 18^\\circ = \\cos 72^\\circ = \\frac{\\sqrt{5}-1}{4},\\quad \\cos 36^\\circ = \\sin 54^\\circ = \\frac{\\sqrt{5}+1}{4}' },
          { label: '15° & 22.5° Tangents', lhs: '\\tan 15^\\circ = 2-\\sqrt{3},\\quad \\tan 75^\\circ = 2+\\sqrt{3},\\quad \\tan 22.5^\\circ = \\sqrt{2}-1,\\quad \\tan 67.5^\\circ = \\sqrt{2}+1' },
        ],
      },
      {
        id: 's10_3',
        kind: 'formula',
        title: '3. Compound, Double, Half & Triple Angles',
        formulas: [
          { lhs: '\\sin(A \\pm B)', rhs: '\\sin A\\cos B \\pm \\cos A\\sin B' },
          { lhs: '\\cos(A \\pm B)', rhs: '\\cos A\\cos B \\mp \\sin A\\sin B' },
          { lhs: '\\sin(A+B)\\sin(A-B)', rhs: '\\sin^2 A - \\sin^2 B' },
          { lhs: '\\cos(A+B)\\cos(A-B)', rhs: '\\cos^2 A - \\sin^2 B' },
          { lhs: '1 + \\cos 2\\theta = 2\\cos^2\\theta,\\quad 1 - \\cos 2\\theta', rhs: '2\\sin^2\\theta' },
          { lhs: '1 \\pm \\sin 2\\theta', rhs: '(\\cos\\theta \\pm \\sin\\theta)^2' },
          { lhs: '\\cot\\theta + \\tan\\theta = 2\\csc 2\\theta,\\quad \\cot\\theta - \\tan\\theta', rhs: '2\\cot 2\\theta' },
          { lhs: '\\sin 3\\theta', rhs: '3\\sin\\theta - 4\\sin^3\\theta = \\sin\\theta(4\\cos^2\\theta - 1)' },
          { lhs: '\\cos 3\\theta', rhs: '4\\cos^3\\theta - 3\\cos\\theta = \\cos\\theta(1 - 4\\sin^2\\theta)' },
          { lhs: 'A + B = 45^\\circ', separator: '⇒', rhs: '(1 + \\tan A)(1 + \\tan B) = 2' },
        ],
      },
      {
        id: 's10_4',
        kind: 'formula',
        title: '4. Product Series, AP Series & Range',
        formulas: [
          { lhs: '\\sin\\theta\\sin(60^\\circ-\\theta)\\sin(60^\\circ+\\theta)', rhs: '\\frac{1}{4}\\sin 3\\theta' },
          { lhs: '\\cos\\theta\\cos(60^\\circ-\\theta)\\cos(60^\\circ+\\theta)', rhs: '\\frac{1}{4}\\cos 3\\theta' },
          { lhs: '\\tan\\theta\\tan(60^\\circ-\\theta)\\tan(60^\\circ+\\theta)', rhs: '\\tan 3\\theta' },
          { lhs: '\\prod_{k=0}^{n-1}\\cos(2^k\\theta)', rhs: '\\frac{\\sin(2^n\\theta)}{2^n\\sin\\theta}' },
          { lhs: '\\sum_{k=0}^{n-1}\\sin/\\cos(a+kd)', rhs: '\\frac{\\sin(nd/2)}{\\sin(d/2)}\\cdot\\sin/\\cos\\left(a + \\frac{n-1}{2}d\\right)' },
          { lhs: '\\text{Range of } a\\sin\\theta + b\\cos\\theta + c', rhs: '\\left[c - \\sqrt{a^2+b^2},\\; c + \\sqrt{a^2+b^2}\\right]' },
        ],
      },
    ],
    examples: [],
  },
];
