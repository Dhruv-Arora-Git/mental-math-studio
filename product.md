# Product Specification: Mental Math Studio

**Version:** 1.0.0  
**Status:** Approved for Implementation Planning  
**Role:** Senior Product Engineer, Mathematics Educator, UI/UX Designer, QA Engineer  

---

## 1. Product Vision & Philosophy

**Mental Math Studio** is a high-performance, distraction-free personal mental arithmetic training web application. 

Unlike conventional school maths quiz platforms or gamified apps, Mental Math Studio is engineered as a **deliberate practice gym** for numerical fluency, calculation speed, working memory, and mental arithmetic endurance. It strips away infantilizing gamification, cartoon badges, and multiple-choice guessing, providing a focused, high-contrast, keyboard-driven training environment.

### Core Tenets
1. **Zero Multiple-Choice Questions (MCQ):** Real mental agility requires producing the exact answer from memory and calculation, not eliminating unlikely choices. All answers require direct numerical keyboard entry.
2. **Absolute Mathematical Correctness:** Every question is deterministically generated and verified by standalone mathematical engines using integer-safe arithmetic. No AI hallucination, no floating-point rounding errors, and no ambiguous phrasing.
3. **Deep Customizability:** Every mental arithmetic drill can be configured down to operand digit counts, carry/borrow intensity, direction (direct vs. reverse), and table selection.
4. **Data-Driven Fluency Tracking:** Granular analytics measure millisecond-level response times, streaks, accuracy by digit combination, specific multiplication table weak spots, and long-term trends.
5. **Speed & Ergonomics:** Instant keyboard-first flow (`Enter` to submit, auto-focused inputs, zero required mouse interaction during sessions, instant or controlled feedback transitions).

---

## 2. User Personas & Target Use Cases

| Persona | Primary Goal | Key Workflows |
| :--- | :--- | :--- |
| **Quantitative Professionals & Traders** | High-speed multi-digit multiplication, division estimates, percentage & log agility under time pressure. | Time Attack mode, Double $\times$ Double, Division, Logarithms. |
| **Competitive Exam Candidates (CAT, GMAT, GRE, UPSC, ATC)** | Eliminating calculation bottlenecks in high-stakes quantitative exams. | Mixed Practice presets (e.g. "ATC Mental Maths", "Weak Areas"), Tables 12–25 Dodge Mode, Squares & Cubes. |
| **STEM Students & Academics** | Intuitive understanding of logarithms, natural bases ($e$), powers, and arithmetic decomposition. | Logarithms (properties, change of base), Exponentials and $e$, Formula Practice. |
| **Lifelong Mental Math Enthusiasts** | Cognitive training, daily mental sharpness, and beating personal bests. | Daily Goal drills, Stopwatch 50-question sessions, Pure Practice (Zen) mode. |

---

## 3. Detailed Functional Modules & Requirements

### Module 1: Multiplication Tables ("Times Tables Studio")
Dedicated drill environment for single and multi-digit tables up to 99 (standard focus: 2–20, 12–25, or custom).

- **Table Selection:**
  - Single table focus (e.g., table of 14, 17, 19).
  - Multi-table selection (e.g., select tables 13, 14, 16, 17, 18, 19 simultaneously).
- **Multiplier Range:** Configurable bounds (default: 1–10, 1–20, or custom start $M_{min}$ to $M_{max}$).
- **Sequence Modes:**
  - **Normal Sequence:** Questions appear strictly in order: $N \times 1, N \times 2, \dots, N \times 20$.
  - **Dodge Mode (Randomized):** Shuffles the entire sequence of selected multipliers using a deterministic Fisher-Yates shuffle. Every multiplier is guaranteed to be tested without omission or premature repetition until the batch completes.
- **Direction Modes:**
  - **Direct:** Standard multiplication ($14 \times 7 = \ ?$ or $7 \times 14 = \ ?$).
  - **Reverse (Factor / Division Mode):** Given the product and multiplier, find the base or multiplier ($98 \div 14 = \ ?$ or $14 \times \ ? = 98$).
- **Metrics Tracked:** Total time, average response time, accuracy %, fastest correct response, and a breakdown of incorrect multipliers to highlight weak spots (e.g., $14 \times 7$ vs $14 \times 8$).

### Module 2: Squares and Cubes
Systematic recall and rapid squaring/cubing methods (e.g., $(a+b)^2 = a^2 + 2ab + b^2$, Vedic methods).

- **Sub-Modes:**
  1. **Direct Squares:** Calculate $x^2$ for $x \in [x_{min}, x_{max}]$ (e.g., $15^2 = 225$, $37^2 = 1369$).
  2. **Reverse Squares (Square Roots):** Calculate the non-negative integer base given a perfect square: "What is $\sqrt{729}$?" or "729 is the square of which number?".
  3. **Direct Cubes:** Calculate $x^3$ for $x \in [x_{min}, x_{max}]$ (e.g., $12^3 = 1728$).
  4. **Reverse Cubes (Cube Roots):** Calculate the integer cube root given a perfect cube: "1728 is the cube of which number?".
- **Configuration Options:**
  - Custom base range (e.g., Squares: 10–50; Cubes: 1–25).
  - Direction selector: Direct, Reverse, or 50/50 Mixed.
  - Random order or sequential ladder.
  - Strict mathematical invariant: Reverse questions strictly output perfect square/cube integers with exact non-negative integer answers.

### Module 3: Basic Arithmetic Modules (Separate Dedicated Sections)

#### A. Addition
- **Operand Count:** 2, 3, 4, or 5 simultaneous operands (e.g., $47 + 89 + 124$).
- **Digit Length Customization:**
  - Preset pairs: Single + Single, Double + Double, Single + Double, Double + Triple, Triple + Triple.
  - Custom digit assignments per operand ($d_1, d_2, \dots, d_k$ where each $d_i \in [1, 6]$).
- **Carry Difficulty Filter:**
  - *Standard:* Natural random digits.
  - *Carry-Heavy:* Forces digits at corresponding place values to sum $\ge 10$, exercising carrying working memory.
  - *Clean / Low-Carry:* Minimizes carries for speed-running and baseline rhythm.

#### B. Subtraction
- **Digit Length Customization:** Independent digits for minuend ($d_1$) and subtrahend ($d_2$).
- **Sign Control:**
  - *Positive Results Only (Default):* Minuend is guaranteed $\ge$ subtrahend ($A - B \ge 0$).
  - *Allow Negative Results (Optional):* $A - B < 0$ supported; user inputs leading negative sign (`-`).
- **Borrowing Filter:**
  - *Borrowing-Heavy:* Subtrahend digits exceed minuend digits in 1s or 10s columns (e.g., $93 - 48$, $763 - 287$, $1000 - 456$).
  - *Clean / Non-Borrowing:* $a_i \ge b_i$ for straightforward baseline subtraction.

#### C. Multiplication
- **Digit Configurations:**
  - Preset classes: Single $\times$ Single, Single $\times$ Double, Double $\times$ Double, Double $\times$ Triple, Triple $\times$ Triple.
  - Custom bounds: e.g., $A \in [11, 99], B \in [11, 99]$.
- **Specialized Multipliers:**
  - Single-digit multiplier drill (e.g., $847 \times 6$).
  - Selected fixed multipliers (e.g., powers of 5, multiples of 11, multiples of 25).

#### D. Division
- **Divisor Configurations:** Single-digit (1–9), Double-digit (10–99), Triple-digit (100–999).
- **Dividend-Divisor Pair Presets:** Double $\div$ Single, Triple $\div$ Single, Triple $\div$ Double, Four-digit $\div$ Double.
- **Division Modes:**
  1. **Exact Integer Division (Default):** Generates questions where $A = B \times Q$ with remainder $R = 0$. Divisor $B \neq 0$. The answer is the exact integer quotient $Q$.
  2. **Division with Remainder (Advanced):** User enters integer quotient and remainder or quotient with fractional/decimal format (configured in settings).
  3. **Decimal Answer Mode:** User calculates quotient rounded to configurable decimal places (1 to 3 decimal places).

### Module 4: Logarithms
A rigorous mathematical module focusing on logarithmic identities, mental evaluation, and algebraic transformation.

- **Question Categories:**
  1. **Basic Integer Evaluation:** $\log_b x = \ ?$, where $x = b^k$ for integer $k \in [0, 8]$ and base $b \in \{2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16\}$. Examples: $\log_2 64 = 6$, $\log_3 81 = 4$, $\log_5 625 = 4$.
  2. **Product Property:** $\log_b(xy) = \log_b x + \log_b y$. Numerical exercises solving for missing terms or evaluating sums: e.g., $\log_6 4 + \log_6 9 = \log_6(36) = 2$.
  3. **Quotient Property:** $\log_b(x/y) = \log_b x - \log_b y$. E.g., $\log_2 48 - \log_2 3 = \log_2(16) = 4$.
  4. **Power Property:** $\log_b(x^k) = k \log_b x$. E.g., Given $\log_{10} 2 \approx 0.301$, evaluate $\log_{10} 32 = 5 \times 0.301$ or integer base powers: $\log_3(9^4) = 4 \times 2 = 8$.
  5. **Change of Base Formula:** $\frac{\log_c x}{\log_c b} = \log_b x$. E.g., Evaluate $\frac{\log_4 8}{\log_4 2} = \log_2 8 = 3$, or $\frac{\log_{10} 125}{\log_{10} 5} = 3$.
  6. **Reciprocal and Negative Exponent Properties:** $\log_b(1/x) = -\log_b x$. E.g., $\log_3(1/27) = -3$.
  7. **Base-Equal Argument Identity:** $b^{\log_b x} = x$. E.g., $7^{\log_7 42} = 42$.
- **Strict Correctness:** Evaluates only to exact integers or specified fractions. No non-terminating irrational decimals in exact mode.

### Module 5: Exponentials and the Number $e$
Extensible mental training module for natural logarithms ($\ln$) and powers of Euler’s number $e$.

- **Question Categories:**
  1. **Natural Log of Powers:** $\ln(e^n) = n$ for integer $n \in [-10, 20]$ (e.g., $\ln(e^5) = 5$, $\ln(e^{-2}) = -2$).
  2. **Inverse Identity:** $e^{\ln x} = x$ for integer $x \in [1, 100]$ (e.g., $e^{\ln 47} = 47$).
  3. **Fundamental Values:** $\ln(1) = 0$, $\ln(e) = 1$, $e^0 = 1$.
  4. **Compound Log & Exp Operations:** e.g., $\ln(e^3 \cdot e^5) = \ln(e^8) = 8$, $\frac{e^{\ln 12}}{e^{\ln 3}} = \frac{12}{3} = 4$.
  5. **Integer Powers of Small Bases:** Power drills for base 2 (up to $2^{12}$), base 3 (up to $3^6$), base 5 (up to $5^5$).

### Module 6: Mixed Practice Builder (The Flagship Studio)
Enables arbitrary combinations of all training categories with custom sub-configurations and probability weightings.

- **Dynamic Composition:** Combine any subset of categories (e.g., Addition + Division + Logarithms + Squares).
- **Independent Sub-Configurations:** The user configures exact settings for each enabled category (e.g., Addition: Double + Triple; Division: Triple $\div$ Double; Squares: 12–35).
- **Category Probability Weighting:** User assigns percentage weights (e.g., Addition 40%, Division 40%, Multiplication 20%). Generator samples from this exact discrete probability distribution.
- **Preset Management:**
  - Built-in Presets:
    - *Daily Arithmetic:* 30% Addition, 30% Subtraction, 40% Multiplication.
    - *Quantitative Aptitude / ATC:* 25% Tables Dodge, 25% Squares/Cubes, 25% Division, 25% Multiplication.
    - *Log & Exponentials Focus:* 50% Logarithms, 50% Natural Base $e$.
    - *Speed Run:* Single $\times$ Double, Double $+$ Double, 1s per question.
  - Custom Presets: Save current category selection, sub-configs, and weights as named user presets (stored in `localStorage`).

### Module 7: Future-Ready Formula Practice Architecture
An open, registry-based question generation architecture supporting formula-based mental calculation.
- Initial identities:
  - Difference of squares: $(a+b)(a-b) = a^2 - b^2$ (e.g., $43 \times 37 = (40+3)(40-3) = 1600 - 9 = 1591$).
  - Near-hundred multiplication: $98 \times 96 = (100-2)(100-4) = 9408$.
  - Squaring numbers ending in 5: $(10a+5)^2 = 100a(a+1) + 25$ (e.g., $65^2 = 6 \times 7 \times 100 + 25 = 4225$).
  - Percentage to fraction shortcuts: $12.5\% \text{ of } 64 = 64 / 8 = 8$.

---

## 4. Global Session and Timing System

### Session Modes
1. **Time Attack Mode:**
   - Fixed session duration: 30s, 60s, 120s, 300s, or custom seconds.
   - Questions are generated continuously.
   - Session terminates automatically when remaining time hits 0.
   - Primary metric: Throughput (questions/minute) and accuracy under continuous clock pressure.
2. **Stopwatch Mode:**
   - Fixed question quota: 10, 20, 30, 50, 100, or custom count.
   - Clock begins on first question presentation and ticks until the quota is satisfied.
   - Primary metric: Total elapsed time and mean latency per question.

### Per-Question Countdown Timer
- Optional modifier applicable to either Time Attack or Stopwatch modes.
- Configurable per-question limit: e.g., 2.0s, 3.0s, 5.0s, 10.0s.
- Visual countdown bar.
- On expiry: marks the question as "timed-out" (unanswered / incorrect), records response time as maximum allowed, and immediately transitions to the next question.

### Driftless Clock Implementation
- Prevents JavaScript `setInterval` drift caused by thread delays.
- Computed using `performance.now()` deltas against an anchor timestamp:
  $$\Delta t = \text{performance.now()} - t_{\text{anchor}} - t_{\text{paused}}$$
- Full support for session lifecycle states: `idle` $\to$ `running` $\leftrightarrow$ `paused` $\to$ `completed`.
- Configurable **Tab Visibility Auto-Pause:** When the user switches tabs (`document.visibilityState === 'hidden'`), the session optionally pauses automatically to avoid spoiling time limits.

---

## 5. Answer Input, Validation & Question Experience

### Input Ergonomics
- **Display:** Large, high-contrast, centered KaTeX mathematical expression ($36\text{px}$ to $48\text{px}$ font).
- **Single Input:** Large monospace text input (`font-mono`, centered, $28\text{px}$ text).
- **Auto-Focus Lock:** The input field receives focus on mount, question advance, pause resume, and window refocus.
- **Keyboard Submission:** `Enter` key triggers immediate validation.
- **Allowed Characters:** Digits `0-9`, negative sign `-` (at index 0), decimal point `.` (single instance), optional thousand-separator comma `,` (stripped automatically during parsing).
- **Feedback Modes:**
  1. *Instant Auto-Advance:* Validates immediately on `Enter`. Correct answers flash subtle emerald and advance in 150ms. Incorrect answers flash subtle rose, display the expected answer in an unobtrusive banner, and allow a 1000ms review or advance on next keypress.
  2. *Manual Next Keypress:* Requires pressing `Enter` or `Space` after reviewing the result before the next question appears.

---

## 6. Progress Analytics, History & Smart Practice

### Analytics Engine
- **Global Overview:** Cumulative questions answered, total sessions, overall accuracy %, mean response time, best single-question time, active streak, and all-time longest streak.
- **Category Matrix:** Latency and accuracy breakdown for Addition, Subtraction, Multiplication, Division, Tables, Squares/Cubes, Logarithms, Exponentials.
- **Multiplication Table Heatmap:** Interactive $12 \times 12$ / $20 \times 20$ grid color-coded by average speed and accuracy for every pair $(i, j)$.
- **Digit-Length Analysis:** Compares speed across Single $\times$ Single vs Double $\times$ Double vs Double $\times$ Triple.

### Smart Practice Workflows
1. **Weak Area Detection:** Algorithms continuously evaluate performance across the last $N$ attempts per category/table. Items with accuracy $< 80\%$ or average latency $> 1.5\times$ the median are highlighted.
2. **Mistake Review ("Drill Mistakes"):** One-click button after any session or from the dashboard to launch a targeted practice batch consisting solely of questions failed in recent sessions.
3. **Daily Goal:** User sets a daily target (e.g., 50 questions/day). A clean circular progress ring on the dashboard tracks daily completion with date tracking.
4. **Session Comparison:** Select any two historical sessions (e.g., Today's 14-table Dodge vs Last Week's) to view side-by-side delta metrics (Accuracy $\Delta$, Latency $\Delta$, Speed Distribution curve).
5. **Pure Practice Mode (Zen Mode):** Toggle that strips all headers, timers, streaks, and progress counts from the active practice screen, showing only the question and input for pure focused immersion.

### Data Portability
- 100% browser-local persistence via `localStorage` (with IndexedDB fallback for high volume).
- One-click JSON data export (complete session history, presets, settings).
- One-click JSON data import with schema validation.
- Full offline capability (PWA compatible).
