import { SessionRecord, CategoryId, Question } from '../../types';

export interface OverallStats {
  totalQuestions: number;
  totalSessions: number;
  overallAccuracy: number;
  averageResponseTimeMs: number;
  fastestResponseTimeMs: number;
  currentStreak: number;
  longestStreak: number;
}

export interface CategoryStat {
  categoryId: CategoryId;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  avgSpeedMs: number;
}

export interface TableCellStat {
  table: number;
  multiplier: number;
  totalAttempts: number;
  correctCount: number;
  accuracy: number;
  avgSpeedMs: number;
}

export interface WeakAreaItem {
  id: string;
  title: string;
  category: CategoryId;
  accuracy: number;
  avgSpeedMs: number;
  totalAttempts: number;
  reason: 'low_accuracy' | 'high_latency';
}

export class AnalyticsService {
  public static calculateOverallStats(sessions: SessionRecord[]): OverallStats {
    if (sessions.length === 0) {
      return {
        totalQuestions: 0,
        totalSessions: 0,
        overallAccuracy: 100,
        averageResponseTimeMs: 0,
        fastestResponseTimeMs: 0,
        currentStreak: 0,
        longestStreak: 0,
      };
    }

    let totalQuestions = 0;
    let totalCorrect = 0;
    let totalTimeMs = 0;
    let fastestMs = Infinity;

    // Streaks
    let currentStreak = 0;
    let longestStreak = 0;

    // Read sessions in reverse (newest first)
    for (const session of sessions) {
      for (const attempt of session.attempts) {
        totalQuestions++;
        totalTimeMs += attempt.timeSpentMs;

        if (attempt.isCorrect) {
          totalCorrect++;
          if (attempt.timeSpentMs < fastestMs) {
            fastestMs = attempt.timeSpentMs;
          }
        }
      }
    }

    // Calculate streaks chronologically
    let runningStreak = 0;
    for (let i = sessions.length - 1; i >= 0; i--) {
      for (const attempt of sessions[i].attempts) {
        if (attempt.isCorrect) {
          runningStreak++;
          if (runningStreak > longestStreak) {
            longestStreak = runningStreak;
          }
        } else {
          runningStreak = 0;
        }
      }
    }
    currentStreak = runningStreak;

    return {
      totalQuestions,
      totalSessions: sessions.length,
      overallAccuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 1000) / 10 : 100,
      averageResponseTimeMs: totalQuestions > 0 ? Math.round(totalTimeMs / totalQuestions) : 0,
      fastestResponseTimeMs: fastestMs === Infinity ? 0 : Math.round(fastestMs),
      currentStreak,
      longestStreak,
    };
  }

  public static calculateCategoryBreakdown(sessions: SessionRecord[]): Record<CategoryId, CategoryStat> {
    const map: Partial<Record<CategoryId, { total: number; correct: number; timeMs: number }>> = {};

    for (const session of sessions) {
      for (const attempt of session.attempts) {
        const cat = attempt.question.categoryId;
        if (!map[cat]) {
          map[cat] = { total: 0, correct: 0, timeMs: 0 };
        }
        map[cat]!.total++;
        if (attempt.isCorrect) map[cat]!.correct++;
        map[cat]!.timeMs += attempt.timeSpentMs;
      }
    }

    const result: Record<string, CategoryStat> = {};
    for (const [cat, data] of Object.entries(map)) {
      result[cat] = {
        categoryId: cat as CategoryId,
        totalQuestions: data!.total,
        correctCount: data!.correct,
        accuracy: data!.total > 0 ? Math.round((data!.correct / data!.total) * 1000) / 10 : 0,
        avgSpeedMs: data!.total > 0 ? Math.round(data!.timeMs / data!.total) : 0,
      };
    }
    return result as Record<CategoryId, CategoryStat>;
  }

  public static calculateTableHeatmap(sessions: SessionRecord[], maxTable: number = 12): TableCellStat[][] {
    // 2D grid: row = table (1 to maxTable), col = multiplier (1 to maxTable)
    const grid: TableCellStat[][] = [];
    const statsMap = new Map<string, { total: number; correct: number; timeMs: number }>();

    for (const session of sessions) {
      for (const attempt of session.attempts) {
        if (attempt.question.categoryId === 'tables') {
          let t = attempt.question.metadata.table;
          let m = attempt.question.metadata.multiplier;
          if ((!t || !m) && attempt.question.metadata.operands) {
            if (attempt.question.subType === 'tables_reverse') {
              t = Number(attempt.question.metadata.operands[1]);
              m = Number(attempt.question.expectedAnswer);
            } else {
              t = Number(attempt.question.metadata.operands[0]);
              m = Number(attempt.question.metadata.operands[1]);
            }
          }
          if (t && m) {
            const key = `${t}x${m}`;
            const existing = statsMap.get(key) || { total: 0, correct: 0, timeMs: 0 };
            existing.total++;
            if (attempt.isCorrect) existing.correct++;
            existing.timeMs += attempt.timeSpentMs;
            statsMap.set(key, existing);
          }
        }
      }
    }

    for (let t = 1; t <= maxTable; t++) {
      const row: TableCellStat[] = [];
      for (let m = 1; m <= maxTable; m++) {
        const key = `${t}x${m}`;
        const data = statsMap.get(key) || { total: 0, correct: 0, timeMs: 0 };
        row.push({
          table: t,
          multiplier: m,
          totalAttempts: data.total,
          correctCount: data.correct,
          accuracy: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 100,
          avgSpeedMs: data.total > 0 ? Math.round(data.timeMs / data.total) : 0,
        });
      }
      grid.push(row);
    }

    return grid;
  }

  public static detectWeakAreas(sessions: SessionRecord[]): WeakAreaItem[] {
    const weakList: WeakAreaItem[] = [];
    const catBreakdown = this.calculateCategoryBreakdown(sessions);

    for (const [cat, stat] of Object.entries(catBreakdown)) {
      if (stat.totalQuestions >= 5) {
        if (stat.accuracy < 80) {
          weakList.push({
            id: `weak_${cat}_acc`,
            title: `${cat.replace(/_/g, ' ').toUpperCase()}`,
            category: cat as CategoryId,
            accuracy: stat.accuracy,
            avgSpeedMs: stat.avgSpeedMs,
            totalAttempts: stat.totalQuestions,
            reason: 'low_accuracy',
          });
        } else if (stat.avgSpeedMs > 3500) {
          weakList.push({
            id: `weak_${cat}_speed`,
            title: `${cat.replace(/_/g, ' ').toUpperCase()}`,
            category: cat as CategoryId,
            accuracy: stat.accuracy,
            avgSpeedMs: stat.avgSpeedMs,
            totalAttempts: stat.totalQuestions,
            reason: 'high_latency',
          });
        }
      }
    }

    return weakList;
  }

  public static extractRecentMistakes(sessions: SessionRecord[], limit: number = 20): Question[] {
    const mistakes: Question[] = [];
    const seenIds = new Set<string>();

    for (const session of sessions) {
      for (const attempt of session.attempts) {
        if (!attempt.isCorrect && !seenIds.has(attempt.question.id)) {
          seenIds.add(attempt.question.id);
          mistakes.push(attempt.question);
          if (mistakes.length >= limit) return mistakes;
        }
      }
    }
    return mistakes;
  }

  public static compareSessions(a: SessionRecord, b: SessionRecord) {
    return {
      accuracyDelta: b.summary.accuracyPercentage - a.summary.accuracyPercentage,
      speedDeltaMs: b.summary.averageResponseTimeMs - a.summary.averageResponseTimeMs,
      questionsDelta: b.summary.totalQuestions - a.summary.totalQuestions,
      streakDelta: b.summary.longestStreak - a.summary.longestStreak,
    };
  }
}
