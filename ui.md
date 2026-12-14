# UI / UX Specification: Mental Math Studio

**Version:** 1.0.0  
**Target Device:** MacBook Pro / Air (Primary), iPad / Tablets, Mobile  
**Design Theme:** Distraction-Free Professional Dark Mode ("The Mental Arithmetic Gym")

---

## 1. Design System & Visual Foundation

### 1.1 Color Palette
The interface is grounded in a deep slate / obsidian palette with subtle elevations and a single disciplined accent.

| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `--bg-base` | `#090A0F` | Global canvas background |
| `--bg-surface` | `#12141C` | Card containers, panels, navigation header |
| `--bg-surface-elevated`| `#181B26` | Hover states, active tabs, modal surfaces |
| `--border-subtle` | `#1F2433` | Card dividers, input borders, table borders |
| `--border-focus` | `#4F46E5` | Active focus rings, selected controls |
| `--text-primary` | `#F8FAFC` | Main headings, mathematical expressions, user input |
| `--text-secondary` | `#94A3B8` | Subtext, labels, metadata, inactive icons |
| `--text-muted` | `#64748B` | Subtle hints, timestamps, disabled indicators |
| `--accent-primary` | `#6366F1` | Primary CTA buttons, active progress rings (Indigo) |
| `--accent-hover` | `#4F46E5` | CTA hover states |
| `--color-success` | `#10B981` | Correct answer flash, accuracy badges $\ge 90\%$ (Emerald) |
| `--color-error` | `#F43F5E` | Incorrect answer flash, weak area badges $< 75\%$ (Rose) |
| `--color-warning` | `#F59E0B` | Question timeout, medium accuracy alerts (Amber) |

### 1.2 Typography
- **UI Interface Font:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `system-ui`, sans-serif. Clean, crisp, neutral.
- **Numerical & Answer Input Font:** `JetBrains Mono`, `SF Mono`, `monospace`. Ensures tabular alignment of digits, uniform spacing, and high legibility during rapid mental calculation.
- **Mathematical Formula Font:** `KaTeX` (Computer Modern / AMS fonts). Renders subscripts, superscripts, fractions, radicals ($\sqrt{x}$), and logarithmic bases ($\log_b x$) with mathematical rigor.

### 1.3 Layout & Spacing Principles
- **No Clutter:** Maximum of 1 primary action per screen context.
- **Zero Gimmicks:** No bouncing avatars, confetti particles, cartoon mascot dialogs, or intrusive popups.
- **Generous Breathing Room:** Centered question canvases with $64\text{px}$–$120\text{px}$ vertical padding to keep eyes focused solely on the numbers.
- **Keyboard-First:** Every action can be completed without moving hands away from the keyboard.

---

## 2. Information Architecture & Navigation

```
┌────────────────────────────────────────────────────────────────────────┐
│                        MENTAL MATH STUDIO TOPBAR                       │
│ [Logo / Studio]  [Dashboard] [Categories] [Mixed] [Analytics] [Settings]│
│                                           [Daily Goal: 34/50] [Zen Mode]│
└────────────────────────────────────────────────────────────────────────┘
```

The application is structured into five primary views:
1. **Dashboard:** High-level performance pulse, Daily Goal ring, Quick Start buttons, recent session history, weak area radar.
2. **Category Hub & Section Configs:** Individual dedicated hubs for each mathematical discipline (Tables, Squares/Cubes, Addition, Subtraction, Multiplication, Division, Logarithms, Exponentials, Formulas).
3. **Mixed Practice Studio:** Multi-operation builder with independent sub-configs, percentage sliders, and presets.
4. **Active Practice Arena:** The high-focus execution stage (distraction-free, responsive KaTeX math, input auto-focus).
5. **Session Results & Analytics:** Post-session autopsy, mistake review, and longitudinal analytics.

---

## 3. Screen Specifications & Wireframes

### 3.1 Dashboard Screen

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ MENTAL MATH STUDIO                       Dashboard  Categories  Mixed  Analytics  ⚙   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                         │
│  ┌─────────────────────────┐  ┌──────────────────────────────────────────────────────┐  │
│  │   DAILY TARGET          │  │  QUICK START TRAINING                                │  │
│  │     ╭───────╮           │  │  [▶ Resume Last: Times Table 14 (Dodge)]             │  │
│  │    │  38/50  │  76%     │  │  [▶ Daily Mixed Workout (30 Questions)]               │  │
│  │     ╰───────╯           │  │  [▶ Review Mistakes (7 Weak Questions)]              │  │
│  │   12 questions to goal  │  │  [▶ 60s Time Attack: Double × Double]                │  │
│  └─────────────────────────┘  └──────────────────────────────────────────────────────┘  │
│                                                                                         │
│  OVERALL PERFORMANCE PULSE                                                              │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌───────────────────────┐  │
│  │ Total Answered  │ │ Overall Accuracy│ │ Avg Speed / Q   │ │ Current / Best Streak │  │
│  │ 2,845           │ │ 93.4%           │ │ 1.84s           │ │ 18 / 64               │  │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘ └───────────────────────┘  │
│                                                                                         │
│  WEAK AREAS & ATTENTION NEEDED                                                          │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │ ⚠ Multiplication Table 17 (Avg: 3.42s, Accuracy: 72%)  [Practice Table 17]       │  │
│  │ ⚠ Double - Double Borrowing (Accuracy: 78%)            [Practice Subtraction]     │  │
│  │ ⚠ Logarithms Change of Base (Avg: 4.80s)               [Practice Logarithms]      │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                         │
│  RECENT SESSIONS                                                                        │
│  ┌──────────────────┬───────────────┬────────────┬───────────┬──────────────┬────────┐  │
│  │ Mode             │ Category      │ Questions  │ Accuracy  │ Avg Speed    │ Action │  │
│  ├──────────────────┼───────────────┼────────────┼───────────┼──────────────┼────────┤  │
│  │ Stopwatch        │ Table 14 Dodge│ 20 / 20    │ 95%       │ 1.42s        │ View   │  │
│  │ Time Attack (60s)│ Mixed Preset  │ 34         │ 91%       │ 1.76s        │ View   │  │
│  └──────────────────┴───────────────┴────────────┴───────────┴──────────────┴────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 3.2 Category Selection & Individual Configuration Screens

Each mathematical domain features its own tailored configuration view before launching a session.

#### 3.2.1 Times Tables Configuration Screen
- **Table Selector:** Grid of pill buttons `[ 2 ] [ 3 ] ... [ 12 ] [ 13 ] [ 14 ] [ 17 ] [ 19 ] ... [ Custom ]`. Multi-selection toggle allowed.
- **Range:** Slider or numerical input: `From: 1` to `To: 20` (defaults: 1–10 or 1–20).
- **Sequence Mode:**
  - `[ Normal Sequence ]`: Multipliers 1, 2, 3...
  - `[ Dodge Mode (Shuffled) ]`: Random permutation of multipliers without duplicates.
- **Direction:**
  - `[ Direct (14 × 7 = ?) ]`
  - `[ Reverse (98 ÷ 14 = ?) ]`
  - `[ Mixed (50% Direct, 50% Reverse) ]`
- **Session Timing Preset:** Time Attack (30s, 60s, 120s) or Stopwatch (10, 20, 50 Qs).
- **Per-Question Timer:** Off, 2.0s, 3.0s, 5.0s, 10.0s.

#### 3.2.2 Squares and Cubes Configuration Screen
- **Practice Type:**
  - `[ Direct Squares (x²) ]`
  - `[ Reverse Squares (√x integer base) ]`
  - `[ Direct Cubes (x³) ]`
  - `[ Reverse Cubes (∛x integer base) ]`
  - `[ Mixed Squares & Cubes ]`
- **Base Range:** Min Base (e.g., 2), Max Base (e.g., 30 for squares, 15 for cubes).
- **Direction:** Direct, Reverse, or Both.

#### 3.2.3 Basic Arithmetic Configuration Screens (Addition, Subtraction, Multiplication, Division)
- **Addition:**
  - Number of operands: 2, 3, 4, 5.
  - Operand Digit Matrix: Operand 1 digits, Operand 2 digits, Operand 3 digits.
  - Presets: Single+Single, Double+Double, Single+Double, Double+Triple, Triple+Triple.
  - Carry Filter: Standard, Carry-Heavy, Low-Carry.
- **Subtraction:**
  - Operand 1 & 2 digits.
  - Positive results only (default: ON).
  - Borrowing filter: Standard, Borrowing-Heavy, Clean.
- **Multiplication:**
  - Digits for multiplicand & multiplier.
  - Multiplier filters: General random, Single-digit focus, Selected table multiples.
- **Division:**
  - Divisor digits: Single (1–9), Double (10–99), Triple.
  - Dividend presets: 2-digit $\div$ 1-digit, 3-digit $\div$ 1-digit, 3-digit $\div$ 2-digit, 4-digit $\div$ 2-digit.
  - Answer Mode: Exact Integer Division (strictly integer quotients with 0 remainder), Division with Remainder, or Decimal (1–3 decimal places).

#### 3.2.4 Logarithms & Exponentials Configuration Screen
- **Categories Checkbox List:**
  - `[✓] Basic Evaluation (log₂ 64, log₃ 81)`
  - `[✓] Product Property (log₆ 4 + log₆ 9)`
  - `[✓] Quotient Property (log₂ 48 - log₂ 3)`
  - `[✓] Power Property (log₃ 9⁴)`
  - `[✓] Change of Base (log₄ 8 / log₄ 2)`
  - `[✓] Reciprocal & Inverse (log₃ 1/27, 7^{log₇ 42})`
  - `[✓] Natural Logarithms & e (ln(e⁵), e^{ln 7}, ln(e))`
- **Base Range:** Restrict to small prime/composite bases $\{2, 3, 4, 5, 6, 7, 8, 9, 10\}$ or $e$.

---

### 3.3 The Mixed Practice Studio (Flagship Builder)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ MIXED PRACTICE STUDIO                                                                   │
│ Build your custom multi-operation mental maths workout                                  │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│  LOAD SAVED PRESETS:                                                                    │
│  [★ Daily Arithmetic] [★ ATC Mental Maths] [★ Advanced Mixed] [★ Weak Areas] [+ New]   │
│                                                                                         │
│  ACTIVE CATEGORIES & PROBABILITY WEIGHTING: (Total: 100%)                               │
│                                                                                         │
│  [✓] Addition (Double + Double, Carry-Heavy)               Weight: [  30%  ] ━━━━●━━━   │
│      ↳ [Configure Sub-rules: 2 Operands, 2-digit + 2-digit]                             │
│                                                                                         │
│  [✓] Division (3-digit ÷ 2-digit, Exact Integer)           Weight: [  30%  ] ━━━━●━━━   │
│      ↳ [Configure Sub-rules: Divisor 11-25, Integer Answer]                             │
│                                                                                         │
│  [✓] Multiplication (Double × Double)                     Weight: [  25%  ] ━━━●━━━━   │
│      ↳ [Configure Sub-rules: 11-40 × 11-40]                                             │
│                                                                                         │
│  [✓] Squares (Base 10 to 35, Direct + Reverse)             Weight: [  15%  ] ━●━━━━━━   │
│      ↳ [Configure Sub-rules: Direct 50%, Reverse 50%]                                   │
│                                                                                         │
│  [ ] Subtraction    [ ] Times Tables    [ ] Logarithms    [ ] Exponentials    [ ] Form. │
│                                                                                         │
│  SESSION MODE:                                                                          │
│  (●) Stopwatch Mode: [ 30 Questions ]       ( ) Time Attack: [ 120 Seconds ]            │
│                                                                                         │
│  PER-QUESTION TIMER:                                                                    │
│  [ 3.0 seconds ] (Optional countdown per question)                                      │
│                                                                                         │
│  [ SAVE AS PRESET... ]                                 [ START MIXED SESSION (Space) ]  │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Interactive Percentage Weighting:** Sliders dynamically balance or feature a one-click `[ Normalize to 100% ]` button so probabilities always sum to exactly 1.0.

---

### 3.4 Active Practice Screen (Zen Training Arena)

The practice view is engineered for extreme focus. There are no navigational sidebars or distracting peripheral animations.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ [Esc] Pause            Stopwatch: 14 / 30  •  Elapsed: 00:23.4            [Zen Mode ☼]  │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                         │
│  ═══════════════════════════════════[ Per-Q Timer: 1.8s ]════════════════════════════   │
│                                                                                         │
│                                                                                         │
│                                                                                         │
│                                     87 × 14                                             │
│                                                                                         │
│                                                                                         │
│                                                                                         │
│                                ┌───────────────┐                                        │
│                                │     1218      │                                        │
│                                └───────────────┘                                        │
│                                                                                         │
│                                                                                         │
│                                                                                         │
│                                                                                         │
│  [Enter] Submit Answer                           Streak: 13  •  Avg: 1.62s              │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Feedback Interaction States
1. **Neutral / Typing State:**
   - Input border: subtle slate (`#1F2433`).
   - Monospace font, $28\text{px}$ height, auto-centered.
2. **Correct Answer Submission:**
   - Input border and subtle backdrop flash emerald (`#10B981`) for 120ms.
   - Immediate seamless transition to next question (0ms delay or configurable 150ms delay).
   - Streak counter increments smoothly.
3. **Incorrect Answer Submission:**
   - Input border flashes rose (`#F43F5E`).
   - Clean, non-jarring feedback strip appears immediately below the input:  
     `Incorrect. Expected: 1218 (Your answer: 1118)`
   - Session advances on next keypress (`Enter` or any digit) or after 1.2s timeout so the user digests the mistake without getting interrupted.
4. **Question Timeout Expiry:**
   - Flash amber (`#F59E0B`). Feedback banner: `Time's up! Answer was: 1218`.

#### Pure Practice Mode (Zen Mode)
When toggled (via `[Zen Mode]` or keyboard shortcut `Z`):
- All non-essential UI disappears: timer text, question counter, streak counter, average speed badge, footer hints.
- Only the **Question expression** and the **Input box** remain on screen.
- Total immersion for deep calculation flow.

---

### 3.5 Session Results Screen

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SESSION COMPLETE                                                   [ Dashboard ]        │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                         │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │  30 Questions  •  Stopwatch Mode  •  Mixed Workout                                │  │
│  │                                                                                   │  │
│  │     ACCURACY             TOTAL TIME           AVG SPEED / Q         BEST TIME     │  │
│  │      93.3%                48.6s                  1.62s                0.84s       │  │
│  │    28 / 30 Correct                                               (Q12: 14 × 2)    │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                         │
│  ACTIONS:                                                                               │
│  [ ▶ Drill Mistakes (2 questions) ]    [ ↺ Play Again ]    [ ⚙ Change Settings ]        │
│                                                                                         │
│  QUESTION BREAKDOWN & AUTOPSY                                                           │
│  Filter: [ All (30) ]  [ Incorrect Only (2) ]  [ Slowest (>2.5s) (4) ]                  │
│                                                                                         │
│  #   Question         Your Input     Expected     Time     Result                       │
│  ─────────────────────────────────────────────────────────────────────────────────────  │
│  1   14 × 7           98             98           1.12s    ✓ Correct                    │
│  2   log₂ 64          6              6            0.94s    ✓ Correct                    │
│  3   87 × 14          1118           1218         3.40s    ✗ Incorrect                  │
│  4   125 ÷ 5          25             25           1.05s    ✓ Correct                    │
│  5   e^{ln 47}        47             47           0.84s    ✓ Correct (Best)             │
│  6   763 - 287        486            476          3.82s    ✗ Incorrect                  │
│  ...                                                                                    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 3.6 Analytics & Progress Screen
- **Global Trend Charts:** Weekly/monthly accuracy curve, rolling average response time (ms).
- **Times Tables Heatmap Matrix:** $12 \times 12$ or $20 \times 20$ grid. Cells colored from Emerald ($<1.2\text{s}$, $100\%$ acc) through Slate to Rose ($>3.0\text{s}$ or $<75\%$ acc). Clicking any cell launches instant focus drill for that specific table product.
- **Digit Combination Speed Matrix:** Compares Double $\times$ Double vs Double $\times$ Single vs Triple $\times$ Double.
- **Historical Session Browser & Comparison Drawer:**
  - Select Session A (e.g., Nov 12) and Session B (e.g., Nov 19).
  - Side-by-side delta cards: Accuracy ($+4.2\%$), Speed ($-380\text{ms}$ faster), Error reduction.

---

## 4. Keyboard Shortcuts & Ergonomics

| Key | Context | Action |
| :--- | :--- | :--- |
| `Enter` | Practice Screen | Submit numerical answer |
| `Enter` or `Space` | Results Screen / Modal | Quick launch "Play Again" or "Advance" |
| `Esc` | Practice Screen | Pause / Resume session |
| `R` | Results Screen | Launch "Drill Mistakes" |
| `Z` | Practice Screen | Toggle Zen / Pure Practice Mode |
| `Tab` | Configuration Screens | Cycle between input fields and pill buttons |
| `1-9`, `-`, `.` | Practice Screen | Valid numerical input entries |

---

## 5. Responsive Design & Viewport Strategy

- **Desktop (MacBook / 13"–16", $\ge 1280\text{px}$):** Default primary experience. Generous centering, large KaTeX formulas ($42\text{px}$), $320\text{px}$ wide answer input.
- **Tablet / iPad ($768\text{px} - 1024\text{px}$):** Fluid card layouts, touch-friendly pill targets (minimum $44\text{px} \times 44\text{px}$ touch targets).
- **Mobile ($< 768\text{px}$):** Single-column stacked layouts; on-screen virtual numeric keypad option for touch users who don't want native mobile keyboard jumping.
