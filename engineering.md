# Engineering Architecture & Technical Specification: Mental Math Studio

**Version:** 1.0.0  
**Stack:** React 19, TypeScript 5.5+, Vite, Tailwind CSS, KaTeX, Vitest  
**Target:** 100% Offline-capable, Client-side Architecture, Zero External API Dependency  

---

## 1. System Architecture Overview

Mental Math Studio is engineered around a clean, decoupled unidirectional architecture. The core mathematical generation and timing systems are strictly isolated from the React UI view layer.

```
┌────────────────────────────────────────────────────────────────────────┐
│                              REACT UI LAYER                            │
│  ┌───────────────┐ ┌────────────────┐ ┌─────────────────────────────┐  │
│  │ PracticeView  │ │ DashboardView  │ │ MixedPracticeBuilderView   │  │
│  └───────┬───────┘ └───────┬────────┘ └──────────────┬──────────────┘  │
│          │                 │                         │                 │
│          ▼                 ▼                         ▼                 │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                      APPLICATION STATE (Zustand)                 │  │
│  │   - Session Store      - Settings Store      - History Store     │  │
│  └───────┬─────────────────┬─────────────────────────┬──────────────┘  │
└──────────┼─────────────────┼─────────────────────────┼─────────────────┘
           │                 │                         │                  
┌──────────▼─────────────────▼─────────────────────────▼─────────────────┐
│                           CORE DOMAIN LAYER                            │
│                                                                        │
│  ┌───────────────────────┐ ┌─────────────────┐ ┌────────────────────┐  │
│  │  Question Generator   │ │  Driftless      │ │  Analytics &       │  │
│  │  Registry             │ │  Clock Timer    │ │  Weak Area Engine  │  │
│  │  - Arithmetic         │ │  - Time Attack  │ │  - Latency / Acc   │  │
│  │  - Tables / Squares   │ │  - Stopwatch    │ │  - Matrix Heatmap  │  │
│  │  - Logarithms / Exp   │ │  - Per-Q Timer  │ │  - Mistake Queue   │  │
│  │  - Formula Extensible │ │                 │ │                    │  │
│  └───────────┬───────────┘ └─────────────────┘ └────────────────────┘  │
│              │                                                         │
│              ▼                                                         │
│  ┌───────────────────────────────────────────┐                         │
│  │  Mathematical Engine & Validation Parser │                         │
│  │  - BigInt Integer Safety                  │                         │
│  │  - Toleranced Float / Exact Decimal Eval  │                         │
│  │  - Strict Invariant Verification          │                         │
│  └───────────────────────────────────────────┘                         │
└────────────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                           PERSISTENCE LAYER                            │
│   - LocalStorage / IndexedDB Storage Adapter                           │
│   - Schema Versioning & Migrations                                     │
│   - JSON Backup Export / Import Engine                                 │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Data Models & TypeScript Interfaces

### 2.1 Question and Verification Models

```typescript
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
  id: string;                      // Unique UUID / nanoid
  categoryId: CategoryId;
  subType: string;                 // e.g., 'table_dodge', 'reverse_cube', 'change_of_base'
  displayKaTeX: string;            // LaTeX formula rendered in practice view (e.g., '14 \\times 7', '\\log_2 64')
  plainTextPrompt?: string;        // Fallback or accessible text
  expectedAnswer: string;          // Normalized string representation of answer (e.g., '98', '6', '-4')
  numericAnswer: number | bigint;  // Numerical answer for strict mathematical equivalence checks
  acceptableAnswers: string[];     // Array of alternative valid representations (e.g. ['0.5', '.5', '1/2'])
  format: AnswerFormat;
  decimalPrecision?: number;       // For decimal modes (e.g., 2 decimal places)
  metadata: {
    operands: (number | bigint)[];
    operator: string;
    difficultyRating?: number;     // Estimated cognitive load score (1-10)
    tag?: string;                  // e.g., 'borrowing-heavy', 'table-17'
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
```

### 2.2 Session Configuration and State

```typescript
export type TimerMode = 'time_attack' | 'stopwatch';

export interface SessionConfig {
  id: string;
  name: string;
  categoryId: CategoryId;
  timerMode: TimerMode;
  sessionDurationSeconds?: number; // For Time Attack (e.g., 60, 120)
  targetQuestionCount?: number;    // For Stopwatch (e.g., 20, 50)
  perQuestionTimerSeconds?: number;// 0 or undefined = disabled
  categoryConfig: Record<string, any>; // Category-specific settings
  pauseOnTabHidden: boolean;
  feedbackMode: 'instant' | 'manual';
  instantAdvanceDelayMs: number;   // e.g., 150ms on correct, 1000ms on incorrect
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
```

---

## 3. Mathematical Engines & Question Generators

### 3.1 Strict Invariant Requirements
1. **Integer Safety:** Numbers with intermediate operations that could exceed $2^{53}-1$ or require exact digit arithmetic are handled via native `BigInt`.
2. **Strict Division Verification:**
   - In exact integer division mode, divisor $d \in [d_{min}, d_{max}] \setminus \{0\}$.
   - We generate random integer quotient $q \in [q_{min}, q_{max}]$ and compute dividend $D = d \times q$.
   - **Invariant:** $D \pmod d \equiv 0$ and $d \neq 0$. Non-integer quotients are mathematically impossible under this generation model.
3. **Strict Reverse Square/Cube Verification:**
   - We choose an integer base $b \in [b_{min}, b_{max}]$.
   - Compute square $S = b^2$ or cube $C = b^3$.
   - Prompt: "$\sqrt{S}$" or "$S$ is the square of which number?".
   - **Invariant:** The expected answer is strictly $b \in \mathbb{N}_0$. No irrational square roots can ever be generated.
4. **Logarithmic Properties Verification:**
   - Base $b \in \{2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16\}$.
   - For basic evaluation: integer exponent $k \in [0, 8]$; compute argument $x = b^k$. Expected answer: $k$.
   - For Product Property: choose bases and split factors: choose $m, n$ such that $m \times n = b^k$.
     Example: $b=6, k=2 \implies x=36$; pick factor $m=4, n=9$. Display: $\log_6 4 + \log_6 9 = \log_6 36 = 2$.
   - For Change of Base: $\frac{\log_c b^k}{\log_c b} = k$. Expected answer: $k$.
5. **Exponentials & Number $e$:**
   - Identities evaluated symbolically:
     - $\ln(e^k) = k$ for $k \in [-10, 20]$.
     - $e^{\ln x} = x$ for $x \in [1, 100]$.
     - $\ln(e) = 1$, $e^0 = 1$.
   - Never generate approximations unless specifically in an approximation drill.

### 3.2 Question Generator Registry Architecture

To ensure the architecture is future-ready for Formula Practice and any subsequent mental arithmetic modules, we implement a decoupled **Question Generator Registry**.

```typescript
export interface IQuestionGenerator<TConfig = any> {
  categoryId: CategoryId;
  name: string;
  defaultConfig: TConfig;
  generate(config: TConfig, prng: () => number): Question;
  validateConfig(config: TConfig): boolean;
}

export class QuestionGeneratorRegistry {
  private static generators: Map<CategoryId, IQuestionGenerator> = new Map();

  public static register(generator: IQuestionGenerator): void {
    this.generators.set(generator.categoryId, generator);
  }

  public static get(categoryId: CategoryId): IQuestionGenerator {
    const gen = this.generators.get(categoryId);
    if (!gen) {
      throw new Error(`Generator for category '${categoryId}' is not registered.`);
    }
    return gen;
  }

  public static getAll(): IQuestionGenerator[] {
    return Array.from(this.generators.values());
  }
}
```

### 3.3 Generation Algorithms by Module

#### Times Tables Generator
- **Dodge Mode (Shuffled):** 
  Maintains a pre-shuffled deck of tuples `[table, multiplier]`. Uses the Fisher-Yates algorithm with an internal index pointer. When all tuples are drawn, a fresh shuffle occurs. Multipliers are never discarded or dropped.
- **Reverse Mode:** 
  Generates $T \times M = P$. Displays $P \div T = \ ?$ with expected answer $M$, or $P \div \ ? = T$.

#### Addition & Subtraction (Carry/Borrow Filters)
- **Carry-Heavy Generation:**
  To generate two $n$-digit numbers $A$ and $B$ that force carrying:
  For each place value $i \in [0, n-1]$:
  Select $a_i \in [1, 9]$ and $b_i \in [10 - a_i, 9]$. This guarantees $a_i + b_i \ge 10$ at every stage.
- **Borrow-Heavy Subtraction:**
  For minuend $A$ and subtrahend $B$ ($A \ge B$):
  Force $a_i < b_i$ at chosen positions (e.g. units and tens) with $a_{n-1} > b_{n-1}$ to keep $A > B$.

#### Mixed Practice Weighting Algorithm
Uses discrete cumulative distribution sampling:
1. Normalize user-configured category weights: $w_i' = \frac{w_i}{\sum w_k}$.
2. Generate random $r \in [0, 1)$ using PRNG.
3. Select category $c_j$ where $\sum_{k=0}^{j-1} w_k' \le r < \sum_{k=0}^{j} w_k'$.
4. Delegate generation to `QuestionGeneratorRegistry.get(c_j).generate(subConfig, prng)`.

---

## 4. Driftless Timing Engine

Standard `setInterval` or `setTimeout` mechanisms in JavaScript suffer from thread suspension and timer drift (accumulating tens of milliseconds per minute). Mental Math Studio uses an anchor-based clock.

```typescript
export class DriftlessTimer {
  private startTime: number = 0;
  private pausedTime: number = 0;
  private pauseAnchor: number = 0;
  private isRunning: boolean = false;
  private rafHandle: number | null = null;
  private onTickCallback: (elapsedMs: number) => void;

  constructor(onTick: (elapsedMs: number) => void) {
    this.onTickCallback = onTick;
  }

  public start(): void {
    this.startTime = performance.now();
    this.pausedTime = 0;
    this.isRunning = true;
    this.tick();
  }

  public pause(): void {
    if (!this.isRunning) return;
    this.pauseAnchor = performance.now();
    this.isRunning = false;
    if (this.rafHandle) cancelAnimationFrame(this.rafHandle);
  }

  public resume(): void {
    if (this.isRunning) return;
    this.pausedTime += performance.now() - this.pauseAnchor;
    this.isRunning = true;
    this.tick();
  }

  public getElapsedMs(): number {
    if (!this.isRunning) {
      return this.pauseAnchor - this.startTime - this.pausedTime;
    }
    return performance.now() - this.startTime - this.pausedTime;
  }

  private tick = (): void => {
    if (!this.isRunning) return;
    this.onTickCallback(this.getElapsedMs());
    this.rafHandle = requestAnimationFrame(this.tick);
  };

  public stop(): number {
    const finalElapsed = this.getElapsedMs();
    this.pause();
    return finalElapsed;
  }
}
```

### Tab Visibility Handling
```typescript
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && activeSession.config.pauseOnTabHidden) {
    timer.pause();
    sessionStore.setPaused(true);
  }
});
```

---

## 5. Answer Parsing, Normalization & Validation

Input validation must be robust against whitespace, accidental commas, and leading plus signs, while strictly checking mathematical correctness.

```typescript
export interface ValidationResult {
  isValid: boolean;
  isCorrect: boolean;
  parsedInput: string;
  errorMessage?: string;
}

export function validateAnswer(userInput: string, question: Question): ValidationResult {
  // 1. Sanitize input: trim whitespace, strip standard thousands commas
  const cleaned = userInput.trim().replace(/,/g, '');
  
  if (cleaned.length === 0) {
    return { isValid: false, isCorrect: false, parsedInput: cleaned, errorMessage: 'Empty input' };
  }

  // 2. Reject non-numerical characters (allowed: digits, single leading '-', single '.')
  const numRegex = /^-?\d+(\.\d+)?$/;
  if (!numRegex.test(cleaned)) {
    return { isValid: false, isCorrect: false, parsedInput: cleaned, errorMessage: 'Invalid number format' };
  }

  // 3. Exact matching against acceptable answers array
  if (question.acceptableAnswers.includes(cleaned)) {
    return { isValid: true, isCorrect: true, parsedInput: cleaned };
  }

  // 4. Numerical equivalence check
  if (question.format === 'integer') {
    try {
      const userBig = BigInt(cleaned);
      const expectedBig = BigInt(question.expectedAnswer);
      return { isValid: true, isCorrect: userBig === expectedBig, parsedInput: cleaned };
    } catch {
      // Fallback to standard comparison if not integer
    }
  }

  if (question.format === 'decimal') {
    const userFloat = parseFloat(cleaned);
    const expectedFloat = parseFloat(question.expectedAnswer);
    const epsilon = Math.pow(10, -(question.decimalPrecision ?? 2)) / 2;
    const isCorrect = Math.abs(userFloat - expectedFloat) <= epsilon;
    return { isValid: true, isCorrect, parsedInput: cleaned };
  }

  // Default exact string match
  return { isValid: true, isCorrect: cleaned === question.expectedAnswer, parsedInput: cleaned };
}
```

---

## 6. Persistence & Storage Strategy

- **Storage Adapter:** Browser `localStorage` with a robust fallback wrapper.
- **Keys:**
  - `mms_sessions_v1`: Array of completed `SessionRecord`.
  - `mms_presets_v1`: Array of custom `SessionConfig` presets.
  - `mms_settings_v1`: Global user preferences (Zen mode, audio, daily goal).
- **Export / Import Engine:**
  - Generates a timestamped JSON file: `mental-math-studio-backup-YYYY-MM-DD.json`.
  - Validates imported schema version before overwriting storage.
  - Supports merge mode or overwrite mode.

---

## 7. Explicit Acceptance Criteria & Test Cases

### AC 1: Multiplication Tables & Dodge Mode
- **Criteria:** Selecting Table 14 with range 1–10 in Dodge mode must generate all 10 products $\{14 \times 1, \dots, 14 \times 10\}$ in a randomized order without duplicates or dropped multipliers.
- **Test:** Verify in 100 test runs that every multiplier $1 \dots 10$ is present exactly once in each 10-question sequence.

### AC 2: Mathematical Correctness of Division
- **Criteria:** Under Exact Integer Division, dividend $A$ and divisor $B$ must always satisfy $A \pmod B == 0$ and $B > 0$.
- **Test:** Run 5,000 automated division generations across Single, Double, and Triple divisors; assert $A \pmod B === 0$ and expected quotient $Q == A / B$.

### AC 3: Reverse Squares and Cubes
- **Criteria:** Reverse square and reverse cube questions must strictly evaluate to non-negative integer roots.
- **Test:** Run 2,000 generations across base ranges 2–100 (squares) and 2–30 (cubes); assert $\sqrt{S} \in \mathbb{Z}^+$ and $\sqrt[3]{C} \in \mathbb{Z}^+$.

### AC 4: Subtraction Sign Control
- **Criteria:** When "Positive results only" is enabled, minuend $A \ge$ subtrahend $B$ for all generated questions.
- **Test:** Run 2,000 subtraction generations; assert all expected answers are $\ge 0$.

### AC 5: Logarithms & Exponentials Evaluation
- **Criteria:** Logarithmic and exponential identities must evaluate to mathematically exact numbers.
- **Test:** Assert $\ln(e^n) == n$, $e^{\ln x} == x$, and $\log_b b^k == k$ across all valid ranges.

### AC 6: Mixed Practice Weighting Compliance
- **Criteria:** Given weights Addition 50%, Multiplication 30%, Division 20%, generating 1,000 questions must match the specified distribution within statistical tolerance ($\pm 5\%$).
- **Test:** Monte Carlo simulation asserting Chi-Square goodness-of-fit.

### AC 7: Driftless Timer Accuracy
- **Criteria:** Session timer must not drift by more than $\pm 10\text{ms}$ over a 5-minute simulated run compared to wall-clock `performance.now()`.
- **Test:** Vitest mock timer benchmarks comparing timer ticks against delta timestamps.

---

## 8. Technical Risks & Resolution Matrix

| Risk / Ambiguity | Impact | Resolution / Default Decision |
| :--- | :--- | :--- |
| **Large Integer Overflow in JS** | Incorrect answers for large multi-digit products ($> 2^{53}-1$). | Use native `BigInt` for all integer calculations and comparisons. |
| **Timer Drift during background tab** | Session duration becomes distorted if user leaves tab. | Hook `visibilitychange` API; auto-pause timer by default; calculate exact elapsed time via `performance.now()` deltas upon resumption. |
| **KaTeX Render Latency** | Slight layout shift or lag during rapid question transitions. | Pre-render KaTeX expression strings or use lightweight KaTeX HTML generation with memoized formula trees. |
| **Input Focus Loss on Question Advance** | User types answer but input box isn't focused, causing missed keystrokes. | Use `useLayoutEffect` / `requestAnimationFrame` focus lock pattern on the input ref on every question index increment. |
| **Negative Number Parsing** | User types `-` first; premature validation could flag error. | Input validator allows standalone `-` while typing; only evaluates full number upon `Enter` key submission. |
