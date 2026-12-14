import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Pause, 
  Play, 
  Clock, 
  Zap, 
  EyeOff 
} from 'lucide-react';
import { 
  Question, 
  QuestionAttempt, 
  SessionConfig, 
  SessionRecord 
} from '../../types';
import { QuestionGeneratorRegistry, globalTablesTracker } from '../../core/generators';
import { validateAnswer } from '../../core/math/validator';
import { DriftlessTimer } from '../../core/timer/clock';
import { StorageService } from '../../core/storage/db';
import { MathDisplay } from '../../components/common/MathDisplay';
import { InputBox } from '../../components/common/InputBox';
import { TimerBar } from '../../components/common/TimerBar';

interface PracticeViewProps {
  config: SessionConfig;
  zenMode: boolean;
  onToggleZen: () => void;
  onSessionComplete: (record: SessionRecord) => void;
  onAbortSession: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  config,
  zenMode,
  onToggleZen,
  onSessionComplete,
  onAbortSession,
}) => {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [userInput, setUserInput] = useState<string>('');
  const [feedbackState, setFeedbackState] = useState<'neutral' | 'correct' | 'incorrect' | 'timeout'>('neutral');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Timing state
  const [sessionElapsedMs, setSessionElapsedMs] = useState<number>(0);
  const [sessionRemainingMs, setSessionRemainingMs] = useState<number | undefined>(
    config.timerMode === 'time_attack' ? config.sessionDurationSeconds * 1000 : undefined
  );
  const [questionRemainingMs, setQuestionRemainingMs] = useState<number | undefined>(
    config.perQuestionTimerSeconds > 0 ? config.perQuestionTimerSeconds * 1000 : undefined
  );

  // Refs for accurate state inside async callbacks / timers
  const attemptsRef = useRef<QuestionAttempt[]>([]);
  const questionStartTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<DriftlessTimer | null>(null);
  const isAdvancingRef = useRef<boolean>(false);
  const isCompletedRef = useRef<boolean>(false);
  const startTimeRef = useRef<number>(Date.now());
  const questionIndexRef = useRef<number>(0);
  const currentQuestionRef = useRef<Question | null>(null);
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Streak & metrics state
  const [activeStreak, setActiveStreak] = useState<number>(0);

  // Keep currentQuestionRef in sync
  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);

  // Generate or retrieve question by index
  const getQuestionForIndex = useCallback((idx: number): Question => {
    if (config.fixedQuestions && config.fixedQuestions.length > 0) {
      return config.fixedQuestions[idx % config.fixedQuestions.length];
    }
    const generator = QuestionGeneratorRegistry.get(config.categoryId);
    return generator.generate(config.categoryConfig);
  }, [config]);

  // Finish session and compile record
  const finishSession = useCallback(() => {
    if (isCompletedRef.current) return;
    isCompletedRef.current = true;

    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }

    let timerElapsed = 0;
    if (timerRef.current) {
      timerElapsed = Math.round(timerRef.current.stop().totalElapsedMs);
    }

    const attempts = attemptsRef.current;
    const totalQuestions = attempts.length;
    const correctCount = attempts.filter((a) => a.isCorrect).length;
    const incorrectCount = totalQuestions - correctCount;
    const totalTimeMs = attempts.reduce((acc, curr) => acc + curr.timeSpentMs, 0);

    const correctTimes = attempts.filter((a) => a.isCorrect).map((a) => a.timeSpentMs);
    const fastestMs = correctTimes.length > 0 ? Math.min(...correctTimes) : 0;
    const allTimes = attempts.map((a) => a.timeSpentMs);
    const slowestMs = allTimes.length > 0 ? Math.max(...allTimes) : 0;

    // Calculate true longest streak from attempts directly
    let runningStreak = 0;
    let maxStreak = 0;
    for (const a of attempts) {
      if (a.isCorrect) {
        runningStreak++;
        if (runningStreak > maxStreak) maxStreak = runningStreak;
      } else {
        runningStreak = 0;
      }
    }

    const calculatedDuration = timerElapsed > 0 ? Math.max(timerElapsed, totalTimeMs) : totalTimeMs;

    const record: SessionRecord = {
      id: `record_${Date.now()}`,
      config,
      startedAt: startTimeRef.current,
      endedAt: Date.now(),
      totalDurationMs: calculatedDuration,
      attempts,
      summary: {
        totalQuestions,
        correctCount,
        incorrectCount,
        accuracyPercentage: totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0,
        averageResponseTimeMs: totalQuestions > 0 ? Math.round(totalTimeMs / totalQuestions) : 0,
        fastestCorrectResponseMs: Math.round(fastestMs),
        slowestResponseMs: Math.round(slowestMs),
        longestStreak: maxStreak,
      },
    };

    onSessionComplete(record);
  }, [config, onSessionComplete]);

  // Advance to next question or end session
  const advanceNextQuestion = useCallback(() => {
    if (isCompletedRef.current) return;

    const nextIdx = questionIndexRef.current + 1;
    const targetCount = config.fixedQuestions && config.fixedQuestions.length > 0
      ? config.fixedQuestions.length
      : config.targetQuestionCount;

    if (
      config.timerMode === 'stopwatch' &&
      targetCount > 0 &&
      nextIdx >= targetCount
    ) {
      finishSession();
      return;
    }

    const nextQ = getQuestionForIndex(nextIdx);
    questionIndexRef.current = nextIdx;
    currentQuestionRef.current = nextQ;
    setCurrentQuestion(nextQ);
    setQuestionIndex(nextIdx);
    setUserInput('');
    setFeedbackState('neutral');
    setFeedbackMessage(null);
    isAdvancingRef.current = false;
    questionStartTimeRef.current = Date.now();

    if (timerRef.current) {
      timerRef.current.startQuestionTimer();
    }
  }, [config, getQuestionForIndex, finishSession]);

  // Handle Per-Question timeout
  const handleQuestionTimeout = useCallback(() => {
    const q = currentQuestionRef.current;
    if (isAdvancingRef.current || isCompletedRef.current || !q) return;
    isAdvancingRef.current = true;

    const timeSpent = config.perQuestionTimerSeconds * 1000;
    attemptsRef.current.push({
      questionId: q.id,
      question: q,
      userInput: '',
      isCorrect: false,
      timeSpentMs: timeSpent,
      timestamp: Date.now(),
      timedOut: true,
    });

    setActiveStreak(0);
    setFeedbackState('timeout');
    setFeedbackMessage(`Time's up! Expected answer was: ${q.expectedAnswer}`);

    advanceTimeoutRef.current = setTimeout(() => {
      advanceNextQuestion();
    }, 1100);
  }, [config.perQuestionTimerSeconds, advanceNextQuestion]);

  // Callback refs so DriftlessTimer never holds stale closures
  const finishSessionRef = useRef(finishSession);
  finishSessionRef.current = finishSession;

  const handleQuestionTimeoutRef = useRef(handleQuestionTimeout);
  handleQuestionTimeoutRef.current = handleQuestionTimeout;

  // Answer Submission Handler
  const handleSubmitAnswer = (overrideInput?: string, isAutoSubmit: boolean = false) => {
    const q = currentQuestionRef.current;
    if (isAdvancingRef.current || isCompletedRef.current || !q || isPaused) return;

    const inputToValidate = overrideInput !== undefined ? overrideInput : userInput;
    const validation = validateAnswer(inputToValidate, q);
    if (!validation.isValid && !isAutoSubmit) {
      return;
    }

    isAdvancingRef.current = true;
    const timeSpent = timerRef.current
      ? timerRef.current.getQuestionElapsedMs()
      : Date.now() - questionStartTimeRef.current;

    const attempt: QuestionAttempt = {
      questionId: q.id,
      question: q,
      userInput: validation.parsedInput,
      isCorrect: validation.isCorrect,
      timeSpentMs: Math.max(50, Math.round(timeSpent)),
      timestamp: Date.now(),
      timedOut: false,
    };
    attemptsRef.current.push(attempt);

    if (validation.isCorrect) {
      setActiveStreak((prev) => prev + 1);
      setFeedbackState('correct');

      advanceTimeoutRef.current = setTimeout(() => {
        advanceNextQuestion();
      }, config.instantAdvanceDelayMs || 120);
    } else {
      setActiveStreak(0);
      setFeedbackState('incorrect');
      setFeedbackMessage(
        `Incorrect. Expected: ${q.expectedAnswer} (You entered: ${validation.parsedInput})`
      );

      advanceTimeoutRef.current = setTimeout(() => {
        advanceNextQuestion();
      }, 1100);
    }
  };

  // Real-time input change with instant auto-submit on correct answer
  const handleInputChange = (val: string) => {
    setUserInput(val);

    const autoSubmit = StorageService.getSettings().autoSubmitOnCorrect ?? true;
    const q = currentQuestionRef.current;
    if (autoSubmit && !isAdvancingRef.current && !isCompletedRef.current && q && !isPaused) {
      const validation = validateAnswer(val, q);
      if (validation.isValid && validation.isCorrect) {
        handleSubmitAnswer(val, true);
      }
    }
  };

  // Timer Initialization
  useEffect(() => {
    globalTablesTracker.reset();
    isCompletedRef.current = false;
    isAdvancingRef.current = false;
    attemptsRef.current = [];
    questionIndexRef.current = 0;
    startTimeRef.current = Date.now();

    const firstQ = getQuestionForIndex(0);
    currentQuestionRef.current = firstQ;
    setCurrentQuestion(firstQ);

    const timer = new DriftlessTimer({
      onTick: (elapsed, remaining) => {
        setSessionElapsedMs(elapsed);
        if (remaining !== undefined) {
          setSessionRemainingMs(remaining);
        }
        if (config.perQuestionTimerSeconds > 0) {
          setQuestionRemainingMs(timer.getQuestionRemainingMs());
        }
      },
      onTimeAttackComplete: () => {
        finishSessionRef.current();
      },
      onQuestionTimeout: () => {
        handleQuestionTimeoutRef.current();
      },
    });

    timerRef.current = timer;
    timer.start(config.timerMode, config.sessionDurationSeconds, config.perQuestionTimerSeconds);

    const settings = StorageService.getSettings();
    const shouldPauseOnHidden = config.pauseOnTabHidden && settings.pauseOnTabHidden;

    // Tab visibility handling
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && shouldPauseOnHidden) {
        timer.pause();
        setIsPaused(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Keyboard shortcuts: Esc to pause, Z for zen
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        const nowPaused = timer.togglePause();
        setIsPaused(nowPaused);
      } else if (e.key.toLowerCase() === 'z' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        onToggleZen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
      }
      timer.stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const formatTime = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    const tenths = Math.floor((ms % 1000) / 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  };

  const avgSpeedSec =
    attemptsRef.current.length > 0
      ? (
          attemptsRef.current.reduce((acc, curr) => acc + curr.timeSpentMs, 0) /
          attemptsRef.current.length /
          1000
        ).toFixed(1)
      : '0.0';

  const displayTargetCount = config.fixedQuestions && config.fixedQuestions.length > 0
    ? config.fixedQuestions.length
    : config.targetQuestionCount;

  return (
    <div className="relative min-h-screen flex flex-col justify-between py-6 px-4 max-w-4xl mx-auto select-none">
      {/* Top ATC Telemetry Strip (Hidden in Zen Mode) */}
      {!zenMode ? (
        <div className="flex items-center justify-between pb-3.5 border-b border-border-subtle text-sm font-mono text-slate-300">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                if (timerRef.current) {
                  const nowPaused = timerRef.current.togglePause();
                  setIsPaused(nowPaused);
                }
              }}
              className="p-1.5 rounded-lg bg-bg-surface border border-border-subtle hover:border-cyan-500/40 hover:text-cyan-300 transition"
              title="Hold / Pause (Esc)"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            <span className="text-slate-400">
              {config.timerMode === 'stopwatch' ? (
                <>TRACK <span className="text-slate-100 font-semibold">{questionIndex + 1}</span>/{displayTargetCount}</>
              ) : (
                <>T-MINUS <span className="text-cyan-400 font-semibold">{formatTime(sessionRemainingMs || 0)}</span></>
              )}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{formatTime(sessionElapsedMs)}</span>
            </div>

            <div className="flex items-center space-x-1">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span><span className="text-slate-100 font-semibold">{activeStreak}</span></span>
            </div>

            <div className="hidden sm:inline-block text-slate-500">
              PACE <span className="text-slate-200 font-semibold">{avgSpeedSec}s</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex justify-end pb-2">
          <button
            onClick={onToggleZen}
            title="Exit Zen Mode (Z)"
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-400 transition"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Per-Question Countdown Bar (if enabled) */}
      {config.perQuestionTimerSeconds > 0 && questionRemainingMs !== undefined && (
        <TimerBar
          totalMs={config.perQuestionTimerSeconds * 1000}
          remainingMs={questionRemainingMs}
        />
      )}

      {/* Center Stage: Radar Target & Transponder Input */}
      <div className="my-auto text-center space-y-8 py-8 animate-fade-in relative">
        {/* Subtle Radar Crosshair Ring (purely ambient, hidden in Zen) */}
        {!zenMode && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20">
            <div className="w-72 h-72 rounded-full border border-cyan-500/20 flex items-center justify-center">
              <div className="w-48 h-48 rounded-full border border-dashed border-cyan-500/15" />
            </div>
          </div>
        )}

        {/* KaTeX Mathematical Expression */}
        {currentQuestion && (
          <div className="relative z-10 min-h-[100px] flex items-center justify-center px-2">
            <MathDisplay
              math={currentQuestion.displayKaTeX}
              className={`${
                currentQuestion.displayKaTeX.length > 35
                  ? 'text-xl sm:text-3xl md:text-4xl'
                  : 'text-5xl sm:text-6xl md:text-7xl'
              } text-slate-100 tracking-wide font-medium leading-snug`}
            />
          </div>
        )}

        {/* Answer Input */}
        <div className="relative z-10 space-y-4">
          <InputBox
            value={userInput}
            onChange={handleInputChange}
            onSubmit={() => handleSubmitAnswer()}
            feedbackState={feedbackState}
            disabled={isPaused || isAdvancingRef.current}
            placeholder="Squawk..."
            autoFocusKey={questionIndex}
          />

          {/* Feedback Message Banner */}
          {feedbackMessage && (
            <div
              className={`inline-block px-4 py-2.5 rounded-xl text-sm font-mono font-medium animate-fade-in ${
                feedbackState === 'correct'
                  ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-950/40 border border-rose-500/30 text-rose-300'
              }`}
            >
              {feedbackMessage}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Hint */}
      {!zenMode && (
        <div className="text-center text-[11px] text-slate-500 font-mono pt-4 flex items-center justify-center space-x-2">
          <span className="text-emerald-400/90">AUTO-LOCK ON CORRECT</span>
          <span>·</span>
          <span>[ENTER] SUBMIT · [ESC] HOLD · [Z] ZEN</span>
        </div>
      )}

      {/* Hold / Pause Modal Overlay */}
      {isPaused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-sm bg-bg-surface border border-border-subtle rounded-2xl p-6 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 mx-auto flex items-center justify-center text-cyan-400">
              <Pause className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-100">Holding Pattern</h3>
              <p className="text-xs font-mono text-slate-400 mt-1">
                Clock paused. Press [ESC] or resume below.
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  if (timerRef.current) {
                    timerRef.current.resume();
                    setIsPaused(false);
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition"
              >
                Resume Sortie
              </button>
              <button
                onClick={onAbortSession}
                className="w-full py-2.5 rounded-xl bg-bg-base border border-border-subtle text-rose-400 hover:bg-rose-950/20 text-sm font-medium transition"
              >
                Abort Sortie
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
