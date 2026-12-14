/**
 * Driftless Clock Engine
 * Uses performance.now() delta tracking against an anchor timestamp.
 * Eliminates timing drift typical of setInterval counters.
 */

export interface TimerCallbacks {
  onTick: (elapsedMs: number, remainingMs?: number) => void;
  onTimeAttackComplete?: () => void;
  onQuestionTimeout?: () => void;
}

export class DriftlessTimer {
  private startTime: number = 0;
  private pausedAccumulatedMs: number = 0;
  private pauseAnchor: number = 0;
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private intervalHandle: any = null;

  // Session timer settings
  private mode: 'time_attack' | 'stopwatch' = 'stopwatch';
  private totalDurationMs: number = 0;

  // Per-question countdown timer
  private perQuestionLimitMs: number = 0;
  private questionStartTime: number = 0;
  private questionPausedAccumulatedMs: number = 0;

  private callbacks: TimerCallbacks;

  constructor(callbacks: TimerCallbacks) {
    this.callbacks = callbacks;
  }

  public start(
    mode: 'time_attack' | 'stopwatch',
    durationSeconds: number = 60,
    perQuestionSeconds: number = 0
  ): void {
    this.mode = mode;
    this.totalDurationMs = durationSeconds * 1000;
    this.perQuestionLimitMs = perQuestionSeconds * 1000;

    const now = performance.now();
    this.startTime = now;
    this.pausedAccumulatedMs = 0;
    this.isRunning = true;
    this.isPaused = false;

    this.startQuestionTimer();

    if (this.intervalHandle) clearInterval(this.intervalHandle);
    this.intervalHandle = setInterval(this.tick, 50);
  }

  public startQuestionTimer(): void {
    this.questionStartTime = performance.now();
    this.questionPausedAccumulatedMs = 0;
  }

  public getQuestionElapsedMs(): number {
    if (!this.isRunning) return 0;
    if (this.isPaused) {
      return this.pauseAnchor - this.questionStartTime - this.questionPausedAccumulatedMs;
    }
    return performance.now() - this.questionStartTime - this.questionPausedAccumulatedMs;
  }

  public getQuestionRemainingMs(): number | undefined {
    if (this.perQuestionLimitMs <= 0) return undefined;
    const elapsed = this.getQuestionElapsedMs();
    return Math.max(0, this.perQuestionLimitMs - elapsed);
  }

  public getSessionElapsedMs(): number {
    if (!this.isRunning) return 0;
    if (this.isPaused) {
      return this.pauseAnchor - this.startTime - this.pausedAccumulatedMs;
    }
    return performance.now() - this.startTime - this.pausedAccumulatedMs;
  }

  public getSessionRemainingMs(): number | undefined {
    if (this.mode !== 'time_attack') return undefined;
    const elapsed = this.getSessionElapsedMs();
    return Math.max(0, this.totalDurationMs - elapsed);
  }

  public pause(): void {
    if (!this.isRunning || this.isPaused) return;
    this.pauseAnchor = performance.now();
    this.isPaused = true;
  }

  public resume(): void {
    if (!this.isRunning || !this.isPaused) return;
    const pauseDuration = performance.now() - this.pauseAnchor;
    this.pausedAccumulatedMs += pauseDuration;
    this.questionPausedAccumulatedMs += pauseDuration;
    this.isPaused = false;
  }

  public togglePause(): boolean {
    if (this.isPaused) {
      this.resume();
      return false;
    } else {
      this.pause();
      return true;
    }
  }

  public isCurrentlyPaused(): boolean {
    return this.isPaused;
  }

  public isCurrentlyRunning(): boolean {
    return this.isRunning;
  }

  public stop(): { totalElapsedMs: number } {
    const finalElapsed = this.getSessionElapsedMs();
    this.isRunning = false;
    this.isPaused = false;
    if (this.intervalHandle) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
    return { totalElapsedMs: finalElapsed };
  }

  private tick = (): void => {
    if (!this.isRunning || this.isPaused) return;

    const elapsed = this.getSessionElapsedMs();
    const remaining = this.getSessionRemainingMs();

    // Notify tick
    this.callbacks.onTick(elapsed, remaining);

    // Check Time Attack end
    if (this.mode === 'time_attack' && remaining !== undefined && remaining <= 0) {
      this.stop();
      if (this.callbacks.onTimeAttackComplete) {
        this.callbacks.onTimeAttackComplete();
      }
      return;
    }

    // Check Per-Question timeout
    if (this.perQuestionLimitMs > 0) {
      const qRemaining = this.getQuestionRemainingMs();
      if (qRemaining !== undefined && qRemaining <= 0) {
        if (this.callbacks.onQuestionTimeout) {
          this.callbacks.onQuestionTimeout();
        }
      }
    }
  };
}
