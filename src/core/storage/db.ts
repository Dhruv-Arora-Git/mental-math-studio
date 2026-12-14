import { SessionRecord, Preset, UserSettings } from '../../types';

const STORAGE_KEYS = {
  SESSIONS: 'mms_sessions_v1',
  PRESETS: 'mms_presets_v1',
  SETTINGS: 'mms_settings_v1',
  DAILY_PROGRESS: 'mms_daily_progress_v1',
};

// Fallback in-memory map for non-browser environments or when localStorage is blocked
const memoryStorage = new Map<string, string>();

function safeGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return memoryStorage.get(key) ?? null;
  } catch {
    return memoryStorage.get(key) ?? null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
    memoryStorage.set(key, value);
  } catch {
    memoryStorage.set(key, value);
  }
}

function safeRemove(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
    memoryStorage.delete(key);
  } catch {
    memoryStorage.delete(key);
  }
}

export function clearAllMemoryStorage(): void {
  memoryStorage.clear();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear();
    }
  } catch {
    // Ignore
  }
}

export const DEFAULT_SETTINGS: UserSettings = {
  zenModeDefault: false,
  pauseOnTabHidden: true,
  audioFeedback: false,
  dailyGoalQuestions: 50,
  feedbackDelayMs: 150,
  autoSubmitOnCorrect: true,
};

export const BUILT_IN_PRESETS: Preset[] = [
  {
    id: 'preset_daily_arithmetic',
    name: 'Daily Arithmetic',
    description: 'Balanced morning warmup: 30% Addition, 30% Subtraction, 40% Multiplication.',
    isBuiltIn: true,
    createdAt: 1700000000000,
    config: {
      id: 'cfg_daily',
      name: 'Daily Arithmetic',
      categoryId: 'mixed',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 120,
      targetQuestionCount: 30,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {
        categories: [
          {
            categoryId: 'addition',
            enabled: true,
            weight: 30,
            config: { numOperands: 2, digitLengths: [2, 2], carryFilter: 'standard' },
          },
          {
            categoryId: 'subtraction',
            enabled: true,
            weight: 30,
            config: { minuendDigits: 2, subtrahendDigits: 2, allowNegative: false, borrowFilter: 'standard' },
          },
          {
            categoryId: 'multiplication',
            enabled: true,
            weight: 40,
            config: { preset: 'single_double', operand1Digits: 1, operand2Digits: 2 },
          },
        ],
      },
    },
  },
  {
    id: 'preset_atc_mental_maths',
    name: 'ATC Mental Maths',
    description: 'High-speed quantitative drill: Tables Dodge, Squares, Division, Multiplication.',
    isBuiltIn: true,
    createdAt: 1700000000000,
    config: {
      id: 'cfg_atc',
      name: 'ATC Mental Maths',
      categoryId: 'mixed',
      timerMode: 'time_attack',
      sessionDurationSeconds: 60,
      targetQuestionCount: 30,
      perQuestionTimerSeconds: 3,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {
        categories: [
          {
            categoryId: 'tables',
            enabled: true,
            weight: 25,
            config: { selectedTables: [12, 13, 14, 16, 17, 18, 19], rangeStart: 1, rangeEnd: 20, sequenceMode: 'dodge', direction: 'mixed' },
          },
          {
            categoryId: 'squares_cubes',
            enabled: true,
            weight: 25,
            config: { practiceType: 'mixed', minBase: 10, maxBase: 35, direction: 'mixed' },
          },
          {
            categoryId: 'multiplication',
            enabled: true,
            weight: 25,
            config: { preset: 'double_double', operand1Digits: 2, operand2Digits: 2 },
          },
          {
            categoryId: 'division',
            enabled: true,
            weight: 25,
            config: { divisorDigits: 2, dividendPreset: '3_by_2', dividendDigits: 3, mode: 'exact_integer' },
          },
        ],
      },
    },
  },
  {
    id: 'preset_advanced_mixed',
    name: 'Advanced Mixed',
    description: 'Logarithms, Exponentials, Cubes, and 3-digit Arithmetic.',
    isBuiltIn: true,
    createdAt: 1700000000000,
    config: {
      id: 'cfg_advanced',
      name: 'Advanced Mixed',
      categoryId: 'mixed',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 180,
      targetQuestionCount: 25,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {
        categories: [
          {
            categoryId: 'logarithms',
            enabled: true,
            weight: 35,
            config: {
              categories: { basic: true, product: true, quotient: true, power: true, changeOfBase: true, reciprocalInverse: true },
              baseRange: [2, 3, 5, 10],
            },
          },
          {
            categoryId: 'exponentials',
            enabled: true,
            weight: 35,
            config: {
              categories: { naturalLogPowers: true, inverseExp: true, fundamental: true, compound: true, smallBasePowers: true },
            },
          },
          {
            categoryId: 'squares_cubes',
            enabled: true,
            weight: 30,
            config: { practiceType: 'reverse_cubes', minBase: 2, maxBase: 15, direction: 'reverse' },
          },
        ],
      },
    },
  },
];

export class StorageService {
  public static getSessions(): SessionRecord[] {
    try {
      const data = safeGet(STORAGE_KEYS.SESSIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public static saveSession(session: SessionRecord): void {
    try {
      const sessions = this.getSessions();
      sessions.unshift(session);
      if (sessions.length > 200) sessions.length = 200;
      safeSet(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
      this.incrementDailyCount(session.summary.totalQuestions);
    } catch (e) {
      console.error('Failed to save session', e);
    }
  }

  public static clearSessions(): void {
    safeRemove(STORAGE_KEYS.SESSIONS);
  }

  public static getPresets(): Preset[] {
    try {
      const data = safeGet(STORAGE_KEYS.PRESETS);
      const userPresets: Preset[] = data ? JSON.parse(data) : [];
      return [...BUILT_IN_PRESETS, ...userPresets];
    } catch {
      return BUILT_IN_PRESETS;
    }
  }

  public static savePreset(preset: Preset): void {
    try {
      const data = safeGet(STORAGE_KEYS.PRESETS);
      const userPresets: Preset[] = data ? JSON.parse(data) : [];
      const existingIdx = userPresets.findIndex(p => p.id === preset.id);
      if (existingIdx >= 0) {
        userPresets[existingIdx] = preset;
      } else {
        userPresets.push(preset);
      }
      safeSet(STORAGE_KEYS.PRESETS, JSON.stringify(userPresets));
    } catch (e) {
      console.error('Failed to save preset', e);
    }
  }

  public static deletePreset(presetId: string): void {
    try {
      const data = safeGet(STORAGE_KEYS.PRESETS);
      const userPresets: Preset[] = data ? JSON.parse(data) : [];
      const filtered = userPresets.filter(p => p.id !== presetId);
      safeSet(STORAGE_KEYS.PRESETS, JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to delete preset', e);
    }
  }

  public static getSettings(): UserSettings {
    try {
      const data = safeGet(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  public static saveSettings(settings: UserSettings): void {
    try {
      safeSet(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }

  public static getTodayKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  public static getDailyCount(): number {
    try {
      const key = this.getTodayKey();
      const raw = safeGet(`${STORAGE_KEYS.DAILY_PROGRESS}_${key}`);
      return raw ? parseInt(raw, 10) : 0;
    } catch {
      return 0;
    }
  }

  public static incrementDailyCount(amount: number): number {
    try {
      const key = this.getTodayKey();
      const current = this.getDailyCount();
      const next = current + amount;
      safeSet(`${STORAGE_KEYS.DAILY_PROGRESS}_${key}`, next.toString());
      return next;
    } catch {
      return 0;
    }
  }

  // Backup & Restore
  public static exportDataJSON(): string {
    const backup = {
      version: '1.0.0',
      exportedAt: Date.now(),
      sessions: this.getSessions(),
      userPresets: this.getPresets().filter(p => !p.isBuiltIn),
      settings: this.getSettings(),
    };
    return JSON.stringify(backup, null, 2);
  }

  public static importDataJSON(jsonStr: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonStr);
      if (!data || typeof data !== 'object') {
        return { success: false, message: 'Invalid JSON file format.' };
      }
      if (Array.isArray(data.sessions)) {
        safeSet(STORAGE_KEYS.SESSIONS, JSON.stringify(data.sessions));
      }
      if (Array.isArray(data.userPresets)) {
        safeSet(STORAGE_KEYS.PRESETS, JSON.stringify(data.userPresets));
      }
      if (data.settings && typeof data.settings === 'object') {
        safeSet(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
      }
      return { success: true, message: 'Data imported successfully!' };
    } catch (e: any) {
      return { success: false, message: `Failed to parse backup file: ${e.message}` };
    }
  }
}
