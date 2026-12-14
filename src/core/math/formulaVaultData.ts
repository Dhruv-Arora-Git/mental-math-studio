export type FormulaGroupId =
  | 'all'
  | 'cubic'
  | 'algebra'
  | 'triplets'
  | 'logs_exp'
  | 'shortcuts'
  | 'percentages';

export interface FormulaEntry {
  id: string;
  group: Exclude<FormulaGroupId, 'all'>;
  name: string;
  lhs: string;
  rhs: string;
  separator?: '=' | '→';
  note?: string;
}

export const FORMULA_GROUP_LABELS: Record<FormulaGroupId, string> = {
  all: 'All Formulae',
  cubic: 'Cubic',
  algebra: 'Algebra',
  triplets: 'Triplets',
  logs_exp: 'Logs & Exp',
  shortcuts: 'Speed Tricks',
  percentages: 'Percentages',
};

export const ALL_FORMULAE: FormulaEntry[] = [
  // ========================
  // CUBIC IDENTITIES
  // ========================
  {
    id: 'cub_sum_cube',
    group: 'cubic',
    name: 'Cube of Sum',
    lhs: '(a + b)^3',
    rhs: 'a^3 + b^3 + 3ab(a + b)',
  },
  {
    id: 'cub_diff_cube',
    group: 'cubic',
    name: 'Cube of Difference',
    lhs: '(a - b)^3',
    rhs: 'a^3 - b^3 - 3ab(a - b)',
  },
  {
    id: 'cub_a3_plus_b3',
    group: 'cubic',
    name: 'Sum of Cubes',
    lhs: 'a^3 + b^3',
    rhs: '(a + b)(a^2 - ab + b^2) = (a + b)^3 - 3ab(a + b)',
  },
  {
    id: 'cub_a3_minus_b3',
    group: 'cubic',
    name: 'Difference of Cubes',
    lhs: 'a^3 - b^3',
    rhs: '(a - b)(a^2 + ab + b^2) = (a - b)^3 + 3ab(a - b)',
  },
  {
    id: 'cub_3abc_f1',
    group: 'cubic',
    name: '3-Variable Cubic · Form 1',
    lhs: 'a^3 + b^3 + c^3 - 3abc',
    rhs: '(a + b + c)(a^2 + b^2 + c^2 - ab - bc - ac)',
  },
  {
    id: 'cub_3abc_f2',
    group: 'cubic',
    name: '3-Variable Cubic · Form 2',
    lhs: 'a^3 + b^3 + c^3 - 3abc',
    rhs: '(a + b + c)\\left[(a + b + c)^2 - 3(ab + bc + ac)\\right]',
    note: 'Given sum & pairwise sum',
  },
  {
    id: 'cub_3abc_f3',
    group: 'cubic',
    name: '3-Variable Cubic · Form 3',
    lhs: 'a^3 + b^3 + c^3 - 3abc',
    rhs: '\\frac{a + b + c}{2}\\left[3(a^2 + b^2 + c^2) - (a + b + c)^2\\right]',
    note: 'Given sum & sum of squares',
  },
  {
    id: 'cub_3abc_f4',
    group: 'cubic',
    name: '3-Variable Cubic · Form 4',
    lhs: 'a^3 + b^3 + c^3 - 3abc',
    rhs: '\\frac{a + b + c}{2}\\left[(a - b)^2 + (b - c)^2 + (c - a)^2\\right]',
    note: 'Fastest for consecutive / close numbers',
  },
  {
    id: 'cub_zero_sum',
    group: 'cubic',
    name: 'Zero-Sum Corollary',
    lhs: 'a + b + c = 0 \\implies a^3 + b^3 + c^3',
    rhs: '3abc',
  },

  // ========================
  // QUADRATIC & ALGEBRA
  // ========================
  {
    id: 'alg_sq_sum',
    group: 'algebra',
    name: 'Square of Sum',
    lhs: '(a + b)^2',
    rhs: 'a^2 + 2ab + b^2',
  },
  {
    id: 'alg_sq_diff',
    group: 'algebra',
    name: 'Square of Difference',
    lhs: '(a - b)^2',
    rhs: 'a^2 - 2ab + b^2',
  },
  {
    id: 'alg_diff_sq',
    group: 'algebra',
    name: 'Difference of Squares',
    lhs: 'a^2 - b^2',
    rhs: '(a + b)(a - b)',
  },
  {
    id: 'alg_sum_sq_pair',
    group: 'algebra',
    name: 'Sum of Squares Identity',
    lhs: '(a + b)^2 + (a - b)^2',
    rhs: '2(a^2 + b^2)',
  },
  {
    id: 'alg_4ab',
    group: 'algebra',
    name: '4ab Identity',
    lhs: '(a + b)^2 - (a - b)^2',
    rhs: '4ab',
  },
  {
    id: 'alg_3var_sq',
    group: 'algebra',
    name: 'Trinomial Square',
    lhs: '(a + b + c)^2',
    rhs: 'a^2 + b^2 + c^2 + 2(ab + bc + ca)',
  },
  {
    id: 'alg_recip_sq_plus',
    group: 'algebra',
    name: 'Reciprocal Square (+)',
    lhs: 'x + \\frac{1}{x} = k \\implies x^2 + \\frac{1}{x^2}',
    rhs: 'k^2 - 2',
  },
  {
    id: 'alg_recip_sq_minus',
    group: 'algebra',
    name: 'Reciprocal Square (−)',
    lhs: 'x - \\frac{1}{x} = k \\implies x^2 + \\frac{1}{x^2}',
    rhs: 'k^2 + 2',
  },
  {
    id: 'alg_recip_cube_plus',
    group: 'algebra',
    name: 'Reciprocal Cube (+)',
    lhs: 'x + \\frac{1}{x} = k \\implies x^3 + \\frac{1}{x^3}',
    rhs: 'k^3 - 3k',
  },
  {
    id: 'alg_recip_cube_minus',
    group: 'algebra',
    name: 'Reciprocal Cube (−)',
    lhs: 'x - \\frac{1}{x} = k \\implies x^3 - \\frac{1}{x^3}',
    rhs: 'k^3 + 3k',
  },
  {
    id: 'alg_comp_div',
    group: 'algebra',
    name: 'Componendo & Dividendo',
    lhs: '\\frac{a}{b} = \\frac{c}{d} \\implies \\frac{a + b}{a - b}',
    rhs: '\\frac{c + d}{c - d}',
  },

  // ========================
  // PYTHAGOREAN TRIPLETS (1 per row for max clarity)
  // ========================
  {
    id: 'trip_odd_rule',
    group: 'triplets',
    name: 'Odd n Generator',
    lhs: 'n \\text{ is odd}',
    separator: '→',
    rhs: '\\left(n,\\; \\frac{n^2 - 1}{2},\\; \\frac{n^2 + 1}{2}\\right)',
    note: 'e.g. n=7 → (7, 24, 25)',
  },
  {
    id: 'trip_even_rule',
    group: 'triplets',
    name: 'Even n Generator',
    lhs: 'n \\text{ is even}',
    separator: '→',
    rhs: '\\left(n,\\; \\left(\\frac{n}{2}\\right)^2 - 1,\\; \\left(\\frac{n}{2}\\right)^2 + 1\\right)',
    note: 'e.g. n=8 → (8, 15, 17)',
  },
  {
    id: 'trip_euclid',
    group: 'triplets',
    name: "Euclid's Triplet Formula",
    lhs: 'm > n > 0',
    separator: '→',
    rhs: '(m^2 - n^2,\\; 2mn,\\; m^2 + n^2)',
  },
  {
    id: 'trip_3_4_5',
    group: 'triplets',
    name: 'Triplet (3, 4, 5)',
    lhs: '3^2 + 4^2',
    rhs: '5^2',
    note: 'Multiples: 6-8-10 · 9-12-15 · 12-16-20 · 15-20-25',
  },
  {
    id: 'trip_5_12_13',
    group: 'triplets',
    name: 'Triplet (5, 12, 13)',
    lhs: '5^2 + 12^2',
    rhs: '13^2',
    note: 'Multiples: 10-24-26 · 15-36-39',
  },
  {
    id: 'trip_7_24_25',
    group: 'triplets',
    name: 'Triplet (7, 24, 25)',
    lhs: '7^2 + 24^2',
    rhs: '25^2',
    note: 'Multiple: 14-48-50',
  },
  {
    id: 'trip_8_15_17',
    group: 'triplets',
    name: 'Triplet (8, 15, 17)',
    lhs: '8^2 + 15^2',
    rhs: '17^2',
    note: 'Multiple: 16-30-34',
  },
  {
    id: 'trip_9_40_41',
    group: 'triplets',
    name: 'Triplet (9, 40, 41)',
    lhs: '9^2 + 40^2',
    rhs: '41^2',
  },
  {
    id: 'trip_11_60_61',
    group: 'triplets',
    name: 'Triplet (11, 60, 61)',
    lhs: '11^2 + 60^2',
    rhs: '61^2',
  },
  {
    id: 'trip_12_35_37',
    group: 'triplets',
    name: 'Triplet (12, 35, 37)',
    lhs: '12^2 + 35^2',
    rhs: '37^2',
  },
  {
    id: 'trip_20_21_29',
    group: 'triplets',
    name: 'Triplet (20, 21, 29)',
    lhs: '20^2 + 21^2',
    rhs: '29^2',
  },
  {
    id: 'trip_28_45_53',
    group: 'triplets',
    name: 'Triplet (28, 45, 53)',
    lhs: '28^2 + 45^2',
    rhs: '53^2',
  },
  {
    id: 'trip_33_56_65',
    group: 'triplets',
    name: 'Triplet (33, 56, 65)',
    lhs: '33^2 + 56^2',
    rhs: '65^2',
  },
  {
    id: 'trip_36_77_85',
    group: 'triplets',
    name: 'Triplet (36, 77, 85)',
    lhs: '36^2 + 77^2',
    rhs: '85^2',
  },
  {
    id: 'trip_39_80_89',
    group: 'triplets',
    name: 'Triplet (39, 80, 89)',
    lhs: '39^2 + 80^2',
    rhs: '89^2',
  },
  {
    id: 'trip_48_55_73',
    group: 'triplets',
    name: 'Triplet (48, 55, 73)',
    lhs: '48^2 + 55^2',
    rhs: '73^2',
  },
  {
    id: 'trip_65_72_97',
    group: 'triplets',
    name: 'Triplet (65, 72, 97)',
    lhs: '65^2 + 72^2',
    rhs: '97^2',
  },

  // ========================
  // LOGARITHMS & EXPONENTIALS
  // ========================
  {
    id: 'log_prod',
    group: 'logs_exp',
    name: 'Product Rule',
    lhs: '\\log_b(xy)',
    rhs: '\\log_b x + \\log_b y',
  },
  {
    id: 'log_quot',
    group: 'logs_exp',
    name: 'Quotient Rule',
    lhs: '\\log_b\\left(\\frac{x}{y}\\right)',
    rhs: '\\log_b x - \\log_b y',
  },
  {
    id: 'log_pow',
    group: 'logs_exp',
    name: 'Power Rule',
    lhs: '\\log_b(x^k)',
    rhs: 'k\\,\\log_b x',
  },
  {
    id: 'log_base_pow',
    group: 'logs_exp',
    name: 'Base Power Rule',
    lhs: '\\log_{b^m}(x^n)',
    rhs: '\\frac{n}{m}\\log_b x',
  },
  {
    id: 'log_cob',
    group: 'logs_exp',
    name: 'Change of Base',
    lhs: '\\log_b x',
    rhs: '\\frac{\\log_c x}{\\log_c b}',
  },
  {
    id: 'log_recip',
    group: 'logs_exp',
    name: 'Reciprocal Base',
    lhs: '\\log_b a',
    rhs: '\\frac{1}{\\log_a b}',
  },
  {
    id: 'log_inv',
    group: 'logs_exp',
    name: 'Log Inverse & Fundamentals',
    lhs: 'b^{\\log_b x}',
    rhs: 'x \\quad (\\log_b 1 = 0,\\; \\log_b b = 1)',
  },
  {
    id: 'exp_ln',
    group: 'logs_exp',
    name: 'Natural Log & e Identities',
    lhs: '\\ln(e^n) = n,\\;\\; e^{\\ln x}',
    rhs: 'x \\quad (\\ln e = 1,\\; e^0 = 1)',
  },
  {
    id: 'exp_laws',
    group: 'logs_exp',
    name: 'Exponent Laws',
    lhs: 'a^m \\cdot a^n = a^{m+n},\\;\\; \\frac{a^m}{a^n}',
    rhs: 'a^{m-n},\\;\\; (a^m)^n = a^{mn}',
  },

  // ========================
  // SPEED ARITHMETIC SHORTCUTS
  // ========================
  {
    id: 'spd_end5',
    group: 'shortcuts',
    name: 'Square Ending in 5',
    lhs: '(10a + 5)^2',
    rhs: '100\\,a(a + 1) + 25',
    note: 'e.g. 65² → 6×7 | 25 = 4225',
  },
  {
    id: 'spd_near50',
    group: 'shortcuts',
    name: 'Square Near 50',
    lhs: '(50 \\pm d)^2',
    rhs: '100(25 \\pm d) + d^2',
    note: 'e.g. 47² → 22 | 09 = 2209',
  },
  {
    id: 'spd_near100',
    group: 'shortcuts',
    name: 'Square Near 100',
    lhs: '(100 \\pm d)^2',
    rhs: '100(100 \\pm 2d) + d^2',
    note: 'e.g. 96² → 92 | 16 = 9216',
  },
  {
    id: 'spd_mul100',
    group: 'shortcuts',
    name: 'Base-100 Multiply',
    lhs: '(100 - a)(100 - b)',
    rhs: '100(100 - a - b) + ab',
    note: 'e.g. 98 × 96 → 94 | 08 = 9408',
  },
  {
    id: 'spd_sym',
    group: 'shortcuts',
    name: 'Symmetric Multiply',
    lhs: '(x - d)(x + d)',
    rhs: 'x^2 - d^2',
    note: 'e.g. 37 × 43 = 40² − 3² = 1591',
  },

  // ========================
  // PERCENTAGES & FRACTIONS
  // ========================
  {
    id: 'pct_equiv_1',
    group: 'percentages',
    name: 'Fraction ↔ % (1/2 to 1/6)',
    lhs: '\\tfrac{1}{2}=50\\%,\\; \\tfrac{1}{3}=33.\\overline{3}\\%,\\; \\tfrac{1}{4}=25\\%,\\; \\tfrac{1}{5}=20\\%',
    separator: '→',
    rhs: '\\tfrac{1}{6}=16.\\overline{6}\\%',
  },
  {
    id: 'pct_equiv_2',
    group: 'percentages',
    name: 'Fraction ↔ % (1/7 to 1/12)',
    lhs: '\\tfrac{1}{7}=14.28\\%,\\; \\tfrac{1}{8}=12.5\\%,\\; \\tfrac{1}{9}=11.\\overline{1}\\%,\\; \\tfrac{1}{11}=9.\\overline{09}\\%',
    separator: '→',
    rhs: '\\tfrac{1}{12}=8.\\overline{3}\\%',
  },
  {
    id: 'pct_succ',
    group: 'percentages',
    name: 'Successive % Change',
    lhs: '\\text{Net }\\%\\text{ after } a\\%,\\; b\\%',
    rhs: 'a + b + \\frac{ab}{100}',
  },
  {
    id: 'pct_sym',
    group: 'percentages',
    name: 'Percentage Symmetry',
    lhs: 'x\\% \\text{ of } y',
    rhs: 'y\\% \\text{ of } x',
    note: 'e.g. 16% of 25 = 25% of 16 = 4',
  },
  {
    id: 'pct_inv',
    group: 'percentages',
    name: 'Constant Expenditure Rule',
    lhs: '\\text{Price }\\uparrow r\\%',
    separator: '→',
    rhs: '\\text{Qty }\\downarrow \\frac{r}{100 + r} \\times 100\\%',
  },
];
