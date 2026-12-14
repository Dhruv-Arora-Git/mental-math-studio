import { describe, it, expect, beforeEach } from 'vitest';
import katex from 'katex';
import { AnalyticsService } from '../core/analytics/stats';
import { StorageService, clearAllMemoryStorage } from '../core/storage/db';
import { getSpeedRating } from '../features/results/ResultsView';
import { TRIG_SECTIONS, type TrigSection } from '../core/math/trigonometryData';
import { DIFF_CALC_SECTIONS } from '../core/math/calculusData';
import { SessionRecord } from '../types';

describe('Analytics and Storage Systems', () => {
  beforeEach(() => {
    clearAllMemoryStorage();
  });

  const mockSession: SessionRecord = {
    id: 'sess_1',
    startedAt: 1000,
    endedAt: 30000,
    totalDurationMs: 29000,
    config: {
      id: 'cfg_1',
      name: 'Test',
      categoryId: 'multiplication',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 60,
      targetQuestionCount: 5,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {},
    },
    attempts: [
      {
        questionId: 'q1',
        userInput: '98',
        isCorrect: true,
        timeSpentMs: 1500,
        timestamp: 2000,
        timedOut: false,
        question: {
          id: 'q1',
          categoryId: 'tables',
          subType: 'tables_direct',
          displayKaTeX: '14 \\times 7',
          expectedAnswer: '98',
          acceptableAnswers: ['98'],
          format: 'integer',
          metadata: { operands: [14, 7] },
        },
      },
      {
        questionId: 'q2',
        userInput: '99',
        isCorrect: false,
        timeSpentMs: 2500,
        timestamp: 5000,
        timedOut: false,
        question: {
          id: 'q2',
          categoryId: 'tables',
          subType: 'tables_direct',
          displayKaTeX: '14 \\times 8',
          expectedAnswer: '112',
          acceptableAnswers: ['112'],
          format: 'integer',
          metadata: { operands: [14, 8] },
        },
      },
    ],
    summary: {
      totalQuestions: 2,
      correctCount: 1,
      incorrectCount: 1,
      accuracyPercentage: 50,
      averageResponseTimeMs: 2000,
      fastestCorrectResponseMs: 1500,
      slowestResponseMs: 2500,
      longestStreak: 1,
    },
  };

  it('saves and retrieves sessions from StorageService', () => {
    StorageService.saveSession(mockSession);
    const sessions = StorageService.getSessions();
    expect(sessions.length).toBe(1);
    expect(sessions[0].id).toBe('sess_1');
  });

  it('calculates overall analytics accurately', () => {
    const stats = AnalyticsService.calculateOverallStats([mockSession]);
    expect(stats.totalQuestions).toBe(2);
    expect(stats.totalSessions).toBe(1);
    expect(stats.overallAccuracy).toBe(50);
    expect(stats.averageResponseTimeMs).toBe(2000);
    expect(stats.fastestResponseTimeMs).toBe(1500);
  });

  it('exports and imports backup JSON correctly', () => {
    StorageService.saveSession(mockSession);
    const jsonStr = StorageService.exportDataJSON();
    expect(jsonStr).toContain('sess_1');

    clearAllMemoryStorage();
    expect(StorageService.getSessions().length).toBe(0);

    const result = StorageService.importDataJSON(jsonStr);
    expect(result.success).toBe(true);
    expect(StorageService.getSessions().length).toBe(1);
  });

  it('evaluates response times into appropriate speed tiers', () => {
    expect(getSpeedRating(800).tier).toBe('super_fast');
    expect(getSpeedRating(1400).tier).toBe('super_fast');
    expect(getSpeedRating(1800).tier).toBe('fast');
    expect(getSpeedRating(2400).tier).toBe('fast');
    expect(getSpeedRating(2800).tier).toBe('moderate');
    expect(getSpeedRating(3900).tier).toBe('moderate');
    expect(getSpeedRating(4500).tier).toBe('slow');
    expect(getSpeedRating(5900).tier).toBe('slow');
    expect(getSpeedRating(6500).tier).toBe('super_slow');
    expect(getSpeedRating(12000).tier).toBe('super_slow');
  });

  it('attributes both direct and reverse tables accurately in calculateTableHeatmap', () => {
    const tableSession: SessionRecord = {
      ...mockSession,
      attempts: [
        {
          questionId: 't_rev',
          userInput: '7',
          isCorrect: true,
          timeSpentMs: 1200,
          timestamp: 1000,
          timedOut: false,
          question: {
            id: 't_rev',
            categoryId: 'tables',
            subType: 'tables_reverse',
            displayKaTeX: '105 \\div 15',
            expectedAnswer: '7',
            acceptableAnswers: ['7'],
            format: 'integer',
            metadata: { operands: [105, 15], table: 15, multiplier: 7 },
          },
        },
      ],
    };

    const grid = AnalyticsService.calculateTableHeatmap([tableSession], 20);
    const cell15x7 = grid[14][6]; // row 14 = table 15, col 6 = multiplier 7
    expect(cell15x7.table).toBe(15);
    expect(cell15x7.multiplier).toBe(7);
    expect(cell15x7.totalAttempts).toBe(1);
    expect(cell15x7.correctCount).toBe(1);
    expect(cell15x7.avgSpeedMs).toBe(1200);
  });
});

function assertStudySectionsKatex(
  sections: TrigSection[],
  expectedSectionCount: number,
  expectedExampleCount: number
) {
  expect(sections.length).toBe(expectedSectionCount);

  let totalExamples = 0;
  const assertKatex = (expr: string | undefined, ctx: string) => {
    if (!expr) return;
    expect(
      () => katex.renderToString(expr, { throwOnError: true }),
      `KaTeX error in ${ctx}: ${expr}`
    ).not.toThrow();
  };

  for (const sec of sections) {
    expect(sec.blocks.length).toBeGreaterThan(0);

    for (const block of sec.blocks) {
      block.formulas?.forEach((f, idx) => {
        assertKatex(f.lhs, `${sec.id}.${block.id}.formula[${idx}].lhs`);
        assertKatex(f.rhs, `${sec.id}.${block.id}.formula[${idx}].rhs`);
      });
      block.bullets?.forEach((b, idx) => {
        assertKatex(b.math, `${sec.id}.${block.id}.bullet[${idx}].math`);
      });
    }

    sec.tables?.forEach((t) => {
      t.headers.forEach((h, idx) => assertKatex(h, `${sec.id}.${t.id}.header[${idx}]`));
      t.rows.forEach((row, rIdx) => {
        row.forEach((cell, cIdx) => assertKatex(cell, `${sec.id}.${t.id}.row[${rIdx}][${cIdx}]`));
      });
    });

    sec.examples.forEach((ex) => {
      totalExamples += 1;
      assertKatex(ex.questionMath, `${sec.id}.${ex.id}.questionMath`);
      ex.steps.forEach((st, idx) => assertKatex(st.math, `${sec.id}.${ex.id}.step[${idx}]`));
      assertKatex(ex.answerMath, `${sec.id}.${ex.id}.answerMath`);
    });
  }

  expect(totalExamples).toBe(expectedExampleCount);
}

describe('Study Vault Data & KaTeX Validation', () => {
  it('validates all 10 Trigonometry sections and 24 solved examples with strict KaTeX', () => {
    assertStudySectionsKatex(TRIG_SECTIONS, 10, 24);
  });

  it('validates all 5 Differential Calculus sections and 8 solved examples with strict KaTeX', () => {
    assertStudySectionsKatex(DIFF_CALC_SECTIONS, 5, 8);
  });
});
