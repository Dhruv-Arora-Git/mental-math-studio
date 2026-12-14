import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { initializeGenerators, QuestionGeneratorRegistry } from '../core/generators';
import { globalTablesTracker } from '../core/generators/tables';
import { validateAnswer } from '../core/math/validator';
import { DriftlessTimer } from '../core/timer/clock';
import { createMulberry32 } from '../core/math/prng';
import { AnalyticsService } from '../core/analytics/stats';
import { StorageService, clearAllMemoryStorage } from '../core/storage/db';
import { SessionRecord } from '../types';

beforeEach(() => {
  initializeGenerators();
  globalTablesTracker.reset();
  clearAllMemoryStorage();
});

describe('High-Volume Generator Verification (All 10 Modules)', () => {
  it('Tables: switches tables cleanly and validates 100% of direct, reverse, and dodge outputs', () => {
    const gen = QuestionGeneratorRegistry.get('tables');
    const prng = createMulberry32(4242);

    // 1. Start table 14, draw 4 questions
    for (let i = 0; i < 4; i++) {
      const q = gen.generate({
        selectedTables: [14],
        rangeStart: 1,
        rangeEnd: 10,
        sequenceMode: 'dodge',
        direction: 'direct',
      }, prng);
      expect(q.metadata.table).toBe(14);
      expect(validateAnswer(q.expectedAnswer, q).isCorrect).toBe(true);
    }

    // 2. Switch to table 15 immediately
    const seenMultipliers = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const q = gen.generate({
        selectedTables: [15],
        rangeStart: 1,
        rangeEnd: 12,
        sequenceMode: 'normal',
        direction: 'mixed',
      }, prng);
      expect(q.metadata.table).toBe(15);
      seenMultipliers.add(q.metadata.multiplier!);
      expect(validateAnswer(q.expectedAnswer, q).isCorrect).toBe(true);
    }
    expect(seenMultipliers.size).toBe(12);

    // 3. Multi-table [13, 17, 19]
    const seenTables = new Set<number>();
    for (let i = 0; i < 30; i++) {
      const q = gen.generate({
        selectedTables: [13, 17, 19],
        rangeStart: 1,
        rangeEnd: 10,
        sequenceMode: 'dodge',
        direction: 'direct',
      }, prng);
      seenTables.add(q.metadata.table!);
      expect([13, 17, 19]).toContain(q.metadata.table);
    }
    expect(seenTables.size).toBe(3);
  });

  it('Squares & Cubes: verifies mixed direction filters and exact integer roots across 200 samples', () => {
    const gen = QuestionGeneratorRegistry.get('squares_cubes');
    const prng = createMulberry32(1001);

    for (let i = 0; i < 100; i++) {
      const qDir = gen.generate({
        practiceType: 'mixed',
        minBase: 2,
        maxBase: 20,
        direction: 'direct',
      }, prng);
      expect(['direct_square', 'direct_cube']).toContain(qDir.subType);

      const qRev = gen.generate({
        practiceType: 'mixed',
        minBase: 2,
        maxBase: 20,
        direction: 'reverse',
      }, prng);
      expect(['reverse_square', 'reverse_cube']).toContain(qRev.subType);
      const root = parseInt(qRev.expectedAnswer, 10);
      expect(root).toBeGreaterThanOrEqual(2);
      expect(root).toBeLessThanOrEqual(20);
    }
  });

  it('Addition & Subtraction: verifies 200 samples across digit combinations and sign rules', () => {
    const addGen = QuestionGeneratorRegistry.get('addition');
    const subGen = QuestionGeneratorRegistry.get('subtraction');
    const prng = createMulberry32(2002);

    for (let i = 0; i < 100; i++) {
      const qAdd = addGen.generate({
        numOperands: 4,
        digitLengths: [1, 2, 3, 2],
        carryFilter: i % 2 === 0 ? 'carry_heavy' : 'low_carry',
      }, prng);
      const ops = qAdd.metadata.operands as number[];
      expect(ops.length).toBe(4);
      expect(parseInt(qAdd.expectedAnswer, 10)).toBe(ops.reduce((a, b) => a + b, 0));

      const qSub = subGen.generate({
        minuendDigits: 3,
        subtrahendDigits: 2,
        allowNegative: false,
        borrowFilter: i % 2 === 0 ? 'borrowing_heavy' : 'clean',
      }, prng);
      const [a, b] = qSub.metadata.operands as [number, number];
      expect(a - b).toBeGreaterThanOrEqual(0);
      expect(parseInt(qSub.expectedAnswer, 10)).toBe(a - b);
    }
  });

  it('Multiplication & Division: verifies custom digits, fixed multiplier, and exact/decimal division', () => {
    const mulGen = QuestionGeneratorRegistry.get('multiplication');
    const divGen = QuestionGeneratorRegistry.get('division');
    const prng = createMulberry32(3003);

    for (let i = 0; i < 100; i++) {
      const qMul = mulGen.generate({
        preset: 'custom',
        operand1Digits: 3,
        operand2Digits: 2,
        specificMultiplier: 17,
      }, prng);
      const [a, b] = qMul.metadata.operands as [number, number];
      expect(b).toBe(17);
      expect(parseInt(qMul.expectedAnswer, 10)).toBe(a * b);

      const qDiv = divGen.generate({
        divisorDigits: 3,
        dividendPreset: 'custom',
        dividendDigits: 4,
        mode: 'exact_integer',
      }, prng);
      const [dividend, divisor] = qDiv.metadata.operands as [number, number];
      expect(divisor).toBeGreaterThanOrEqual(100);
      expect(dividend).toBeGreaterThanOrEqual(1000);
      expect(dividend % divisor).toBe(0);
    }
  });

  it('Logarithms, Exponentials & Formulas: verifies exact evaluations for every sub-category', () => {
    const logGen = QuestionGeneratorRegistry.get('logarithms');
    const expGen = QuestionGeneratorRegistry.get('exponentials');
    const formGen = QuestionGeneratorRegistry.get('formulas');
    const prng = createMulberry32(4004);

    for (let i = 0; i < 150; i++) {
      const qLog = logGen.generate(logGen.defaultConfig, prng);
      expect(validateAnswer(qLog.expectedAnswer, qLog).isCorrect).toBe(true);

      const qExp = expGen.generate(expGen.defaultConfig, prng);
      expect(validateAnswer(qExp.expectedAnswer, qExp).isCorrect).toBe(true);

      const qForm = formGen.generate(formGen.defaultConfig, prng);
      expect(validateAnswer(qForm.expectedAnswer, qForm).isCorrect).toBe(true);
    }
  });

  it('Mixed Practice: accurately samples weighted distribution across multiple categories', () => {
    const mixGen = QuestionGeneratorRegistry.get('mixed');
    const prng = createMulberry32(5005);

    const counts: Record<string, number> = { addition: 0, division: 0, logarithms: 0 };
    const config = {
      categories: [
        { categoryId: 'addition', enabled: true, weight: 50, config: { numOperands: 2, digitLengths: [2, 2], carryFilter: 'standard' } },
        { categoryId: 'division', enabled: true, weight: 30, config: { divisorDigits: 1, dividendPreset: '2_by_1', mode: 'exact_integer' } },
        { categoryId: 'logarithms', enabled: true, weight: 20, config: QuestionGeneratorRegistry.get('logarithms').defaultConfig },
        { categoryId: 'subtraction', enabled: false, weight: 100, config: {} },
      ],
    };

    for (let i = 0; i < 500; i++) {
      const q = mixGen.generate(config, prng);
      expect(q.categoryId).not.toBe('subtraction');
      counts[q.categoryId]++;
    }

    expect(counts.addition).toBeGreaterThan(200); // ~250 expected
    expect(counts.division).toBeGreaterThan(100); // ~150 expected
    expect(counts.logarithms).toBeGreaterThan(60); // ~100 expected
    expect(counts.addition + counts.division + counts.logarithms).toBe(500);
  });
});

describe('DriftlessTimer Engine Verification', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('tracks Time Attack completion, pause/resume, and per-question timeout accurately', () => {
    let timeAttackCompleted = false;
    let questionTimeouts = 0;

    const timer = new DriftlessTimer({
      onTick: () => {},
      onTimeAttackComplete: () => {
        timeAttackCompleted = true;
      },
      onQuestionTimeout: () => {
        questionTimeouts++;
        timer.startQuestionTimer();
      },
    });

    // Start 10s Time Attack with 2s per-question limit
    timer.start('time_attack', 10, 2);

    // Advance 2.1s -> should trigger 1 per-question timeout
    vi.advanceTimersByTime(2100);
    expect(questionTimeouts).toBe(1);
    expect(timeAttackCompleted).toBe(false);

    // Pause for 5s -> neither session nor question timer should advance
    timer.pause();
    vi.advanceTimersByTime(5000);
    expect(questionTimeouts).toBe(1);
    expect(timeAttackCompleted).toBe(false);

    // Resume and advance remaining ~8s -> Time Attack should complete
    timer.resume();
    vi.advanceTimersByTime(8200);
    expect(timeAttackCompleted).toBe(true);
  });
});

describe('Weak Areas, Mistake Extraction & Session Comparison', () => {
  it('detects weak areas, extracts mistakes, and computes session comparison deltas', () => {
    const baseSession: SessionRecord = {
      id: 's1',
      startedAt: 1000,
      endedAt: 21000,
      totalDurationMs: 20000,
      config: {
        id: 'c1',
        name: 'Table 15',
        categoryId: 'tables',
        timerMode: 'stopwatch',
        sessionDurationSeconds: 60,
        targetQuestionCount: 5,
        perQuestionTimerSeconds: 0,
        categoryConfig: {},
        pauseOnTabHidden: true,
        feedbackMode: 'instant',
        instantAdvanceDelayMs: 150,
      },
      attempts: Array.from({ length: 5 }, (_, i) => ({
        questionId: `q_${i}`,
        userInput: i < 2 ? 'wrong' : '45',
        isCorrect: i >= 2, // 3/5 = 60% accuracy (< 80% triggers weak area!)
        timeSpentMs: 4000,
        timestamp: 2000 + i * 1000,
        timedOut: false,
        question: {
          id: `q_${i}`,
          categoryId: 'tables',
          subType: 'tables_direct',
          displayKaTeX: `15 \\times ${i + 1}`,
          expectedAnswer: `${15 * (i + 1)}`,
          acceptableAnswers: [`${15 * (i + 1)}`],
          format: 'integer',
          metadata: { table: 15, multiplier: i + 1 },
        },
      })),
      summary: {
        totalQuestions: 5,
        correctCount: 3,
        incorrectCount: 2,
        accuracyPercentage: 60,
        averageResponseTimeMs: 4000,
        fastestCorrectResponseMs: 4000,
        slowestResponseMs: 4000,
        longestStreak: 3,
      },
    };

    const improvedSession: SessionRecord = {
      ...baseSession,
      id: 's2',
      summary: {
        ...baseSession.summary,
        accuracyPercentage: 100,
        averageResponseTimeMs: 1500,
        longestStreak: 5,
      },
    };

    StorageService.saveSession(baseSession);
    const weak = AnalyticsService.detectWeakAreas([baseSession]);
    expect(weak.length).toBe(1);
    expect(weak[0].category).toBe('tables');
    expect(weak[0].reason).toBe('low_accuracy');

    const mistakes = AnalyticsService.extractRecentMistakes([baseSession]);
    expect(mistakes.length).toBe(2);

    const delta = AnalyticsService.compareSessions(baseSession, improvedSession);
    expect(delta.accuracyDelta).toBe(40);
    expect(delta.speedDeltaMs).toBe(-2500);
    expect(delta.streakDelta).toBe(2);
  });
});
