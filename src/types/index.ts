export type CategoryId =
  | 'tables'
  | 'squares_cubes'
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'logarithms'
  | 'exponentials'
  | 'mixed'
  | 'formulas';

export type AnswerFormat = 'integer' | 'decimal' | 'fraction' | 'compound';

export interface Question {
  id: string;
  categoryId: CategoryId;
  subType: string;
  displayKaTeX: string;
  plainTextPrompt?: string;
  expectedAnswer: string;
  numericAnswer?: number | bigint;
  acceptableAnswers: string[];
  format: AnswerFormat;
  decimalPrecision?: number;
  metadata: {
    operands?: (number | bigint)[];
    operator?: string;
    difficultyRating?: number;
    tag?: string;
    details?: string;
    table?: number;
    multiplier?: number;
  };
}

export interface QuestionAttempt {
  questionId: string;
  question: Question;
  userInput: string;
  isCorrect: boolean;
  timeSpentMs: number;
  timestamp: number;
  timedOut: boolean;
}

export type TimerMode = 'time_attack' | 'stopwatch';

export interface BaseCategoryConfig {
  [key: string]: any;
}

export interface TablesConfig extends BaseCategoryConfig {
  selectedTables: number[];
  rangeStart: number;
  rangeEnd: number;
  sequenceMode: 'normal' | 'dodge';
  direction: 'direct' | 'reverse' | 'mixed';
}

export interface SquaresCubesConfig extends BaseCategoryConfig {
  practiceType: 'direct_squares' | 'reverse_squares' | 'direct_cubes' | 'reverse_cubes' | 'mixed';
  minBase: number;
  maxBase: number;
  direction: 'direct' | 'reverse' | 'mixed';
}

export interface AdditionConfig extends BaseCategoryConfig {
  numOperands: number; // 2 to 5
  digitLengths: number[]; // e.g. [2, 2] for Double + Double
  carryFilter: 'standard' | 'carry_heavy' | 'low_carry';
}

export interface SubtractionConfig extends BaseCategoryConfig {
  minuendDigits: number;
  subtrahendDigits: number;
  allowNegative: boolean;
  borrowFilter: 'standard' | 'borrowing_heavy' | 'clean';
}

export interface MultiplicationConfig extends BaseCategoryConfig {
  preset: 'single_single' | 'single_double' | 'double_double' | 'double_triple' | 'triple_triple' | 'custom';
  operand1Digits: number;
  operand2Digits: number;
  singleDigitMultiplierOnly?: boolean;
  specificMultiplier?: number;
}

export interface DivisionConfig extends BaseCategoryConfig {
  divisorDigits: 1 | 2 | 3;
  dividendPreset: '2_by_1' | '3_by_1' | '3_by_2' | '4_by_2' | 'custom';
  dividendDigits: number;
  mode: 'exact_integer' | 'with_remainder' | 'decimal';
  decimalPrecision?: number;
}

export interface LogarithmsConfig extends BaseCategoryConfig {
  categories: {
    basic: boolean;
    product: boolean;
    quotient: boolean;
    power: boolean;
    changeOfBase: boolean;
    reciprocalInverse: boolean;
  };
  baseRange: number[]; // e.g. [2, 3, 4, 5, 6, 7, 8, 9, 10]
}

export interface ExponentialsConfig extends BaseCategoryConfig {
  categories: {
    naturalLogPowers: boolean; // ln(e^n) = n
    inverseExp: boolean; // e^(ln x) = x
    fundamental: boolean; // ln(1), ln(e), e^0
    compound: boolean; // ln(e^a * e^b)
    smallBasePowers: boolean; // 2^n, 3^n
  };
}

export interface FormulasConfig extends BaseCategoryConfig {
  categories: {
    diffSquares: boolean; // (a+b)(a-b)
    nearHundred: boolean; // 98 * 96
    squaringEndsIn5: boolean; // 65^2
    percentageFraction: boolean; // 12.5% of 64
    cubicIdentity?: boolean; // a^3 + b^3 + c^3 - 3abc (4 forms)
    pythagoreanTriplets?: boolean; // a^2 + b^2 = c^2 triplets
  };
}

export interface MixedPracticeCategoryItem {
  categoryId: CategoryId;
  weight: number; // 0 to 100
  enabled: boolean;
  config: Record<string, any>;
}

export interface MixedConfig extends BaseCategoryConfig {
  categories: MixedPracticeCategoryItem[];
}

export interface SessionConfig {
  id: string;
  name: string;
  categoryId: CategoryId;
  timerMode: TimerMode;
  sessionDurationSeconds: number; // For Time Attack (e.g. 60)
  targetQuestionCount: number; // For Stopwatch (e.g. 20)
  perQuestionTimerSeconds: number; // 0 = disabled
  categoryConfig: Record<string, any>;
  fixedQuestions?: Question[];
  pauseOnTabHidden: boolean;
  feedbackMode: 'instant' | 'manual';
  instantAdvanceDelayMs: number;
}

export interface SessionRecord {
  id: string;
  config: SessionConfig;
  startedAt: number;
  endedAt: number;
  totalDurationMs: number;
  attempts: QuestionAttempt[];
  summary: {
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    accuracyPercentage: number;
    averageResponseTimeMs: number;
    fastestCorrectResponseMs: number;
    slowestResponseMs: number;
    longestStreak: number;
  };
}

export interface UserSettings {
  zenModeDefault: boolean;
  pauseOnTabHidden: boolean;
  audioFeedback: boolean;
  dailyGoalQuestions: number;
  feedbackDelayMs: number;
  autoSubmitOnCorrect?: boolean;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  config: SessionConfig;
  createdAt: number;
  isBuiltIn?: boolean;
}
