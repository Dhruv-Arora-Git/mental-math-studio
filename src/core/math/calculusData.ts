import type {
  TrigBlockKind,
  TrigContentBlock,
  TrigExample,
  TrigFormulaItem,
  TrigSection,
  TrigTable,
} from './trigonometryData';

export type CalcBlockKind = TrigBlockKind;
export type CalcFormulaItem = TrigFormulaItem;
export type CalcContentBlock = TrigContentBlock;
export type CalcExample = TrigExample;
export type CalcTable = TrigTable;
export type CalcSection = TrigSection;

export const DIFF_CALC_SECTIONS: CalcSection[] = [
  // =========================================================================
  // SECTION 01: LIMITS
  // =========================================================================
  {
    id: 'calc_sec_1',
    number: '01',
    title: 'Limits & Indeterminate Forms',
    summary:
      'Existence (LHL = RHL), 7 indeterminate forms, all standard limits, 10 solving methods, L’Hôpital’s rule, 1^∞, series & Sandwich Theorem.',
    blocks: [
      {
        id: 'c1_existence',
        kind: 'formula',
        title: 'Core Concept & Existence of a Limit at x = a',
        subtitle: 'lim_{x → a} f(x) means x approaches a (x ≠ a) from both sides',
        formulas: [
          {
            label: 'Existence Criterion (L is finite)',
            lhs: '\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = L',
          },
          {
            label: 'Left-Hand Limit (LHL)',
            lhs: '\\lim_{x \\to a^-} f(x)',
            rhs: '\\lim_{h \\to 0^+} f(a - h)',
          },
          {
            label: 'Right-Hand Limit (RHL)',
            lhs: '\\lim_{x \\to a^+} f(x)',
            rhs: '\\lim_{h \\to 0^+} f(a + h)',
          },
        ],
      },
      {
        id: 'c1_lhl_rhl_trap',
        kind: 'trap',
        title: 'When LHL & RHL Must Be Separated',
        subtitle: 'Direct substitution works for smooth functions — NEVER blindly for these 4',
        bullets: [
          {
            lead: '1. Greatest Integer [x] or Fractional Part {x} = x - [x]',
            text: 'Value jumps at every integer.',
          },
          {
            lead: '2. Modulus |x - a|',
            text: 'Sign flips around x = a.',
          },
          {
            lead: '3. Piecewise / Branched Functions',
            text: 'Evaluate separately at every branch boundary point.',
          },
          {
            lead: '4. Terms like 1/x as x → 0 (e.g. e^{1/x}, 2^{1/x})',
            text: 'Check 0+ vs 0- carefully:',
            math: 'x \\to 0^+ \\implies \\frac{1}{x} \\to +\\infty \\implies e^{1/x} \\to \\infty,\\; e^{-1/x} \\to 0 \\quad | \\quad x \\to 0^- \\implies e^{1/x} \\to 0,\\; e^{-1/x} \\to \\infty',
          },
          {
            lead: 'Immediate Neighbourhood Trap',
            text: 'Approaching 1.99 from the right stays strictly below 2:',
            math: '\\lim_{x \\to 1.99^+} [x] = 1 \\quad (\\text{NOT } 2)',
          },
        ],
      },
      {
        id: 'c1_indeterminate',
        kind: 'formula',
        title: 'The 7 Indeterminate Forms',
        subtitle: 'Value cannot be determined by direct substitution; limit techniques are required',
        formulas: [
          {
            label: 'All 7 Forms (Tending values ONLY)',
            lhs: '\\frac{0}{0},\\quad \\frac{\\infty}{\\infty},\\quad \\infty - \\infty,\\quad 0 \\times \\infty,\\quad 1^{\\infty},\\quad 0^0,\\quad \\infty^0',
          },
        ],
      },
      {
        id: 'c1_exact_vs_tending_trap',
        kind: 'trap',
        title: 'Exact Values vs. Tending Values',
        bullets: [
          {
            lead: '(Exact 0) × ∞ = 0',
            text: 'NOT indeterminate!',
            math: '\\lim_{x \\to 1} \\sin(0^\\circ) \\cdot \\tan\\!\\left(\\frac{\\pi x}{2}\\right) = 0',
          },
          {
            lead: '(Exact 1)^∞ = 1',
            text: 'Inside lim_{x→0} (cos 0)^{1/x} = 1^{1/x} = 1, whereas lim_{x→0} (cos x)^{1/x} is a tending 1^∞ form.',
          },
          {
            lead: '0^∞ = 0',
            text: 'NOT an indeterminate form!',
          },
        ],
      },
      {
        id: 'c1_trig_limits',
        kind: 'formula',
        title: 'Standard Trigonometric Limits (x in Radians)',
        subtitle: 'Generalizes whenever θ(x) → 0 as x → a',
        formulas: [
          {
            label: 'Sine & Inverse Sine Forms',
            lhs: '\\lim_{x \\to 0} \\frac{\\sin x}{x} = \\lim_{x \\to 0} \\frac{x}{\\sin x} = \\lim_{x \\to 0} \\frac{\\sin^{-1} x}{x} = \\lim_{x \\to 0} \\frac{x}{\\sin^{-1} x}',
            rhs: '1',
          },
          {
            label: 'Tangent & Inverse Tangent Forms',
            lhs: '\\lim_{x \\to 0} \\frac{\\tan x}{x} = \\lim_{x \\to 0} \\frac{x}{\\tan x} = \\lim_{x \\to 0} \\frac{\\tan^{-1} x}{x} = \\lim_{x \\to 0} \\frac{x}{\\tan^{-1} x}',
            rhs: '1',
          },
          {
            label: 'Cosine Quadratic Limits',
            lhs: '\\lim_{x \\to 0} \\frac{1 - \\cos x}{x^2}',
            rhs: '\\frac{1}{2}, \\qquad \\lim_{x \\to 0} \\frac{\\cos x - 1}{x^2} = -\\frac{1}{2}',
          },
          {
            label: 'Generalization (θ(x) → 0 as x → a)',
            lhs: '\\lim_{x \\to a} \\frac{\\sin \\theta(x)}{\\theta(x)} = 1,\\quad \\lim_{x \\to a} \\frac{\\tan \\theta(x)}{\\theta(x)} = 1',
            rhs: '\\lim_{x \\to a} \\frac{1 - \\cos \\theta(x)}{[\\theta(x)]^2} = \\frac{1}{2}',
            separator: '\\quad | \\quad',
          },
        ],
      },
      {
        id: 'c1_trig_traps',
        kind: 'trap',
        title: 'Trigonometric Limit Traps',
        bullets: [
          {
            lead: '1. Degrees vs. Radians',
            text: 'Convert x° to πx/180 first:',
            math: '\\lim_{x \\to 0} \\frac{\\sin x^\\circ}{x} = \\lim_{x \\to 0} \\frac{\\sin(\\pi x / 180)}{x} = \\frac{\\pi}{180} \\quad (\\text{NOT } 1)',
          },
          {
            lead: '2. Check Where x Goes',
            text: 'Standard sin x / x = 1 only holds when x → 0:',
            math: '\\lim_{x \\to \\infty} \\frac{\\sin x}{x} = 0,\\qquad \\lim_{x \\to \\pi} \\frac{\\sin x}{x} = \\frac{0}{\\pi} = 0,\\qquad \\lim_{x \\to 0} \\frac{x}{\\cos x} = 0,\\qquad \\lim_{x \\to 0} \\frac{\\cos x}{x} = \\text{DNE}',
          },
          {
            lead: '3. GIF with sin x/x and tan x/x',
            text: 'For x ∈ (0, π/2), sin x < x < tan x:',
            math: '\\frac{\\sin x}{x} = 1^- \\implies \\lim_{x \\to 0} \\left[\\frac{\\sin x}{x}\\right] = 0,\\qquad \\frac{\\tan x}{x} = 1^+ \\implies \\lim_{x \\to 0} \\left[\\frac{\\tan x}{x}\\right] = 1',
          },
          {
            lead: 'Limit Taken Before GIF',
            text: 'Order of brackets matters:',
            math: '\\left[\\lim_{x \\to 0} \\frac{\\sin x}{x}\\right] = [1] = 1',
          },
        ],
      },
      {
        id: 'c1_exp_log_alg_limits',
        kind: 'formula',
        title: 'Exponential, Logarithmic & Algebraic Standard Limits',
        formulas: [
          {
            label: 'Base a Exponential (a > 0)',
            lhs: '\\lim_{x \\to 0} \\frac{a^x - 1}{x}',
            rhs: '\\ln a',
          },
          {
            label: 'Natural Exponential',
            lhs: '\\lim_{x \\to 0} \\frac{e^x - 1}{x}',
            rhs: '1',
          },
          {
            label: 'Natural Log',
            lhs: '\\lim_{x \\to 0} \\frac{\\ln(1 + x)}{x}',
            rhs: '1',
          },
          {
            label: 'Base a Logarithm',
            lhs: '\\lim_{x \\to 0} \\frac{\\log_a(1 + x)}{x}',
            rhs: '\\log_a e = \\frac{1}{\\ln a}',
          },
          {
            label: 'Power Difference Limit',
            lhs: '\\lim_{x \\to a} \\frac{x^n - a^n}{x - a}',
            rhs: 'n a^{n - 1}',
          },
          {
            label: 'Ratio of Power Differences',
            lhs: '\\lim_{x \\to a} \\frac{x^m - a^m}{x^n - a^n}',
            rhs: '\\frac{m}{n} a^{m - n}',
          },
        ],
      },
      {
        id: 'c1_special_limits',
        kind: 'shortcut',
        title: 'Special Limits (Memorize for Speed)',
        formulas: [
          { label: 'Log vs Polynomial Growth', lhs: '\\lim_{x \\to \\infty} \\frac{\\ln x}{x}', rhs: '0' },
          { label: 'x ln x at Zero+', lhs: '\\lim_{x \\to 0^+} x \\ln x', rhs: '0' },
          { label: 'x^x at Zero+', lhs: '\\lim_{x \\to 0^+} x^x', rhs: '1' },
          { label: 'x^(1/x) at Infinity', lhs: '\\lim_{x \\to \\infty} x^{1/x}', rhs: '1' },
          { label: 'GIF Ratio at Infinity', lhs: '\\lim_{x \\to \\infty} \\frac{[x]}{x}', rhs: '1' },
          {
            label: 'Euler Limit Definition',
            lhs: '\\lim_{x \\to 0} (1 + x)^{1/x}',
            rhs: 'e = \\lim_{x \\to \\infty} \\left(1 + \\frac{1}{x}\\right)^x',
          },
        ],
      },
      {
        id: 'c1_methods_1_4',
        kind: 'strategy',
        title: 'Methods 1–4: Algebraic & Substitution Techniques',
        bullets: [
          {
            lead: '1. Factorisation',
            text: 'For rational 0/0 forms P(x)/Q(x), factor out (x - a) from numerator and denominator and cancel.',
          },
          {
            lead: '2. Rationalisation',
            text: 'When square roots appear in 0/0 or ∞ - ∞ forms, multiply and divide by the conjugate (√A + √B).',
          },
          {
            lead: '3. Substitution',
            text: 'When x → a (a ≠ 0), set x - a = t so t → 0. When x → ∞, set x = 1/t so t → 0.',
          },
          {
            lead: '4. Forcing the −1 Term',
            text: 'For a^{f(x)} - a^{g(x)}, factor out a^{g(x)}:',
            math: 'a^{f(x)} - a^{g(x)} = a^{g(x)}\\left(a^{f(x) - g(x)} - 1\\right)',
          },
        ],
      },
      {
        id: 'c1_method_5_law_of_love',
        kind: 'formula',
        title: 'Method 5: ∞/∞ Form — “Law of Love” (Dominant Term)',
        subtitle: 'We love ∞ in the denominator because 1/∞ → 0. Divide by highest power or largest base.',
        formulas: [
          {
            label: 'Polynomial Ratio as x → ∞',
            lhs: '\\lim_{x \\to \\infty} \\frac{a_0 x^n + a_1 x^{n-1} + \\dots + a_n}{b_0 x^m + b_1 x^{m-1} + \\dots + b_m}',
            rhs: '\\begin{cases} \\dfrac{a_0}{b_0}, & n = m \\\\ 0, & n < m \\\\ \\pm\\infty\\ (\\text{DNE}), & n > m \\end{cases}',
          },
          {
            label: 'Exponential ∞/∞',
            lhs: '\\text{Divide by largest base } a^n',
            separator: '⇒',
            rhs: '(b/a)^n \\to 0 \\text{ for all smaller bases } b < a',
          },
        ],
      },
      {
        id: 'c1_oral_radical_shortcut',
        kind: 'shortcut',
        title: 'Oral Shortcut for ∞/∞ Radical Limits',
        formulas: [
          {
            label: 'Example (Compare Highest Power x^{1/2})',
            lhs: '\\lim_{x \\to \\infty} \\frac{12\\sqrt{x} + \\sqrt[3]{x} + 5}{\\sqrt{4x + 1} + \\sqrt[3]{8x - 3}}',
            rhs: '\\frac{12}{\\sqrt{4}} = \\frac{12}{2} = 6',
          },
        ],
        note: 'Ignore all lower-power terms (x^{1/3}, constants) and take the ratio of coefficients of highest power.',
      },
      {
        id: 'c1_method_6_lh',
        kind: 'formula',
        title: 'Method 6: L’Hôpital’s Rule (L’H Rule)',
        formulas: [
          {
            label: 'Strictly for 0/0 or ∞/∞ Form ONLY',
            lhs: '\\lim_{x \\to a} \\frac{f(x)}{g(x)}',
            rhs: '\\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}',
          },
        ],
        bullets: [
          {
            lead: 'Separate Derivatives',
            text: 'Differentiate numerator and denominator separately — NEVER apply the quotient rule.',
          },
          {
            lead: 'Know When to Stop',
            text: 'Repeat ONLY while 0/0 or ∞/∞ persists. Stop immediately once the indeterminate form vanishes.',
          },
        ],
      },
      {
        id: 'c1_lh_unknowns_shortcut',
        kind: 'shortcut',
        title: 'Unknown Parameters (a, b, α, β) Using L’Hôpital’s Rule',
        subtitle: 'When lim_{x→a} N(x)/D(x) = L (finite) has D(a) = 0:',
        bullets: [
          { lead: 'Step 1', text: 'Force N(a) = 0 (gives Equation 1).' },
          { lead: 'Step 2', text: 'Apply L’Hôpital’s rule: lim_{x→a} N\'(x)/D\'(x) = L.' },
          { lead: 'Step 3', text: 'If D\'(a) is still 0, force N\'(a) = 0 (gives Equation 2) and repeat!' },
        ],
      },
      {
        id: 'c1_method_7_one_inf',
        kind: 'formula',
        title: 'Method 7: 1^∞ Indeterminate Form Master Formula',
        subtitle: 'If lim f(x) = 1 and lim g(x) = ∞',
        formulas: [
          {
            label: 'Master Formula',
            lhs: '\\lim_{x \\to a} [f(x)]^{g(x)}',
            rhs: '\\exp\\!\\left(\\lim_{x \\to a} (f(x) - 1) \\cdot g(x)\\right) = e^{\\lim_{x \\to a} (f(x) - 1)g(x)}',
          },
        ],
        note: 'Steps: (1) Confirm 1^∞ form. (2) Subtract 1 from f(x). (3) Multiply by g(x). (4) Evaluate L. (5) Answer is e^L (never forget the e!).',
      },
      {
        id: 'c1_methods_8_9_series',
        kind: 'formula',
        title: 'Methods 8–9: Binomial Approximation & Maclaurin Series (x → 0)',
        formulas: [
          { label: 'Binomial Approximation (n ∈ ℝ)', lhs: '(1 + x)^n', separator: '≈', rhs: '1 + nx \\quad (x \\to 0)' },
          { label: 'sin x Series', lhs: '\\sin x', rhs: 'x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots' },
          { label: 'cos x Series', lhs: '\\cos x', rhs: '1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\dots' },
          { label: 'tan x Series', lhs: '\\tan x', rhs: 'x + \\frac{x^3}{3} + \\frac{2x^5}{15} + \\dots' },
          { label: 'e^x Series', lhs: 'e^x', rhs: '1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\dots' },
          { label: 'a^x Series', lhs: 'a^x', rhs: '1 + x \\ln a + \\frac{(x \\ln a)^2}{2!} + \\dots' },
          { label: 'ln(1 + x) Series', lhs: '\\ln(1 + x)', rhs: 'x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\frac{x^4}{4} + \\dots' },
        ],
      },
      {
        id: 'c1_series_vs_lh_shortcut',
        kind: 'shortcut',
        title: 'When to Use Series Expansion Instead of L’Hôpital',
        subtitle: 'Whenever you see variable^{variable} inside a 0/0 limit:',
        formulas: [
          {
            label: 'Conversion Rule',
            lhs: 'u^v',
            rhs: 'e^{v \\ln u}',
          },
          {
            label: 'Classic (1+x)^{1/x} - e Example Formula',
            lhs: '\\lim_{x \\to 0} \\frac{(1 + x)^{1/x} - e}{x}',
            rhs: '-\\frac{e}{2}',
          },
        ],
      },
      {
        id: 'c1_partial_limit_trap',
        kind: 'trap',
        title: 'Partial Limit Evaluation Trap',
        bullets: [
          {
            lead: 'NEVER substitute the limit into only part of a sum/difference',
            text: 'In lim_{t→0} (1/t - ln(1+t)/t²), replacing ln(1+t)/t with 1 wrongly gives 0. Always combine into a single fraction first:',
            math: '\\lim_{t \\to 0} \\frac{t - \\ln(1 + t)}{t^2} = \\lim_{t \\to 0} \\frac{t - (t - t^2/2)}{t^2} = \\frac{1}{2}',
          },
        ],
      },
      {
        id: 'c1_sandwich',
        kind: 'formula',
        title: 'Method 10: Sandwich (Squeeze) Theorem',
        formulas: [
          {
            label: 'Squeeze Rule',
            lhs: 'f(x) \\le g(x) \\le h(x) \\text{ and } \\lim_{x \\to a} f(x) = \\lim_{x \\to a} h(x) = L',
            separator: '⇒',
            rhs: '\\lim_{x \\to a} g(x) = L',
          },
          {
            label: 'Classic GIF Application',
            lhs: '1 - \\frac{1}{x} < \\frac{[x]}{x} \\le 1 \\quad (x > 0)',
            separator: '⇒',
            rhs: '\\lim_{x \\to \\infty} \\frac{[x]}{x} = 1',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'c1_ex_1',
        code: 'EX 1.1',
        title: 'Existence of Limit with e^{1/x}',
        questionText: 'Evaluate:',
        questionMath: '\\lim_{x \\to 0} \\frac{1}{1 + e^{1/x}}',
        steps: [
          { text: 'Check RHL (x → 0⁺):', math: '\\frac{1}{x} \\to +\\infty \\implies e^{1/x} \\to \\infty \\implies \\frac{1}{1 + \\infty} = 0' },
          { text: 'Check LHL (x → 0⁻):', math: '\\frac{1}{x} \\to -\\infty \\implies e^{1/x} \\to 0 \\implies \\frac{1}{1 + 0} = 1' },
          { text: 'Since LHL ≠ RHL (1 ≠ 0), the two-sided limit cannot converge.' },
        ],
        answerMath: '\\text{Does Not Exist (DNE)}',
      },
      {
        id: 'c1_ex_2',
        code: 'EX 1.2',
        title: 'Exponential Factoring & Substitution',
        questionText: 'Evaluate:',
        questionMath: '\\lim_{x \\to \\pi/2} \\frac{a^{\\cot x} - a^{\\cos x}}{\\cot x - \\cos x}',
        steps: [
          { text: 'Force the −1 term by factoring out a^{\\cos x}:', math: '\\lim_{x \\to \\pi/2} a^{\\cos x} \\cdot \\frac{a^{\\cot x - \\cos x} - 1}{\\cot x - \\cos x}' },
          { text: 'Let t = cot x − cos x. As x → π/2, cos x → 0 and cot x → 0, so t → 0 and a^{\\cos(\\pi/2)} = a^0 = 1:', math: '= 1 \\cdot \\lim_{t \\to 0} \\frac{a^t - 1}{t} = \\ln a' },
        ],
        answerMath: '\\ln a',
      },
      {
        id: 'c1_ex_3',
        code: 'EX 1.3',
        title: 'Finding Unknowns via L’Hôpital’s Rule',
        questionText: 'If the following limit is finite, find a and b:',
        questionMath: '\\lim_{x \\to 0} \\frac{\\cos 2x + a\\cos 4x - b}{x^4}',
        steps: [
          { text: 'Denominator → 0 as x → 0, so numerator must → 0:', math: '1 + a - b = 0 \\implies b = 1 + a' },
          { text: 'Apply L’Hôpital once (still 0/0):', math: '\\lim_{x \\to 0} \\frac{-2\\sin 2x - 4a\\sin 4x}{4x^3}' },
          { text: 'Apply L’Hôpital again and force numerator → 0:', math: '\\lim_{x \\to 0} \\frac{-4\\cos 2x - 16a\\cos 4x}{12x^2} \\implies -4 - 16a = 0 \\implies a = -\\frac{1}{4}' },
          { text: 'Back-substitute to find b:', math: 'b = 1 - \\frac{1}{4} = \\frac{3}{4}' },
        ],
        answerMath: 'a = -\\frac{1}{4}, \\quad b = \\frac{3}{4}',
      },
      {
        id: 'c1_ex_4',
        code: 'EX 1.4',
        title: '1^∞ Form with Trig Limit',
        questionText: 'Evaluate:',
        questionMath: 'P = \\lim_{x \\to 0} \\left(\\frac{\\tan x}{x}\\right)^{1/x^2}',
        steps: [
          { text: 'As x → 0, tan x / x → 1 and 1/x² → ∞ (1^∞ form). Apply the master formula:', math: 'P = \\exp\\!\\left(\\lim_{x \\to 0} \\left(\\frac{\\tan x}{x} - 1\\right) \\frac{1}{x^2}\\right) = \\exp\\!\\left(\\lim_{x \\to 0} \\frac{\\tan x - x}{x^3}\\right)' },
          { text: 'Use L’Hôpital on the 0/0 exponent limit:', math: '\\lim_{x \\to 0} \\frac{\\sec^2 x - 1}{3x^2} = \\lim_{x \\to 0} \\frac{\\tan^2 x}{3x^2} = \\frac{1}{3}' },
        ],
        answerMath: 'P = e^{1/3}',
      },
      {
        id: 'c1_ex_5',
        code: 'EX 1.5',
        title: 'Series Expansion for Variable-to-Variable Power',
        questionText: 'Evaluate using Maclaurin series:',
        questionMath: '\\lim_{x \\to 0} \\frac{(1 + x)^{1/x} - e}{x}',
        steps: [
          { text: 'Convert u^v = e^{v ln u}:', math: '\\lim_{x \\to 0} \\frac{e^{\\frac{1}{x} \\ln(1 + x)} - e}{x}' },
          { text: 'Expand ln(1+x) = x - x²/2 + … and divide by x:', math: '= \\lim_{x \\to 0} \\frac{e^{1 - x/2 + \\dots} - e}{x} = e \\lim_{x \\to 0} \\frac{e^{-x/2} - 1}{x}' },
        ],
        answerMath: '-\\frac{e}{2}',
      },
    ],
  },

  // =========================================================================
  // SECTION 02: CONTINUITY
  // =========================================================================
  {
    id: 'calc_sec_2',
    number: '02',
    title: 'Continuity, Discontinuities & IVT',
    summary:
      'Point & interval continuity, discontinuous function families, classification of discontinuities, suspicious points, Dirichlet trick & IVT.',
    blocks: [
      {
        id: 'c2_conditions',
        kind: 'formula',
        title: 'Continuity at a Point & on an Interval',
        formulas: [
          {
            label: 'At a Point x = a (iff all three equal & finite)',
            lhs: '\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = f(a)',
          },
          {
            label: 'On Closed Interval [a, b]',
            lhs: '\\text{Continuous on } (a, b),\\quad \\lim_{x \\to a^+} f(x) = f(a),\\quad \\lim_{x \\to b^-} f(x) = f(b)',
          },
        ],
      },
      {
        id: 'c2_types_discontinuity',
        kind: 'formula',
        title: 'Classification of Discontinuities',
        bullets: [
          {
            lead: '1. Removable Discontinuity (Limit exists & is finite: LHL = RHL = L)',
            text: 'Isolated Point if LHL = RHL ≠ f(a); Missing Point if LHL = RHL but f(a) is not defined.',
          },
          {
            lead: '2. Finite / Jump Non-Removable',
            text: 'LHL ≠ RHL (both finite).',
            math: '\\text{Jump of Discontinuity} = |\\text{RHL} - \\text{LHL}|',
          },
          {
            lead: '3. Infinite Non-Removable',
            text: 'At least one of LHL or RHL is ±∞.',
          },
          {
            lead: '4. Oscillatory Non-Removable',
            text: 'Limit oscillates between two values (e.g. sin(1/x) as x → 0).',
          },
        ],
      },
      {
        id: 'c2_suspicious_points',
        kind: 'shortcut',
        title: 'Where to Check Continuity (Suspicious Points)',
        subtitle: 'Never test every point! Check ONLY these candidates:',
        bullets: [
          { lead: '1. Branch Changes', text: 'Points where piecewise definition of f(x) changes.' },
          { lead: '2. Zero Denominator', text: 'Points where denominator = 0.' },
          { lead: '3. GIF / Fractional Inner Int', text: 'Points where expression INSIDE [g(x)] or {g(x)} becomes an integer (NOT merely where x ∈ ℤ!).' },
          { lead: '4. Domain Endpoints', text: 'Boundary endpoints of the given domain interval.' },
        ],
        note: 'Suspicious points are candidates for discontinuity — you still must test each one!',
      },
      {
        id: 'c2_dirichlet',
        kind: 'shortcut',
        title: 'Dirichlet-Type Functions (ℚ vs. Irrationals)',
        formulas: [
          {
            label: 'Continuous Rule (g, h continuous)',
            lhs: 'f(x) = \\begin{cases} g(x), & x \\in \\mathbb{Q} \\\\ h(x), & x \\notin \\mathbb{Q} \\end{cases}',
            separator: '⇒',
            rhs: 'f \\text{ is continuous ONLY where } g(x) = h(x)',
          },
          {
            label: 'Quick Example',
            lhs: 'x^2 - 1 = 4x + 4 \\implies x^2 - 4x - 5 = 0',
            separator: '⇒',
            rhs: '\\text{Continuous only at } x = -1, 5',
          },
        ],
      },
      {
        id: 'c2_theorems',
        kind: 'formula',
        title: 'Bolzano’s Theorem & Intermediate Value Theorem (IVT)',
        formulas: [
          {
            label: 'Bolzano’s Root Theorem (f continuous on [α, β])',
            lhs: 'f(\\alpha) \\cdot f(\\beta) < 0',
            separator: '⇒',
            rhs: '\\exists\\, c \\in (\\alpha, \\beta) \\text{ such that } f(c) = 0',
          },
          {
            label: 'Intermediate Value Theorem (IVT on [a, b])',
            lhs: 'k \\text{ between } f(a) \\text{ and } f(b)',
            separator: '⇒',
            rhs: '\\exists\\, c \\in (a, b) \\text{ with } f(c) = k; \\text{ Range} = [m, M]',
          },
        ],
      },
    ],
    tables: [
      {
        id: 'c2_std_cont_table',
        title: 'Standard Continuous & Discontinuous Functions',
        headers: ['\\text{Function Type}', '\\text{Continuity Behaviour}'],
        rows: [
          ['\\text{Polynomials},\\; \\sin x,\\; \\cos x,\\; e^x,\\; |x|,\\; \\sin^{-1} x,\\; \\tan^{-1} x,\\; \\cot^{-1} x', '\\text{Continuous everywhere on domain}'],
          ['[x]\\;(\\text{GIF}) \\text{ and } \\{x\\}\\;(\\text{Fractional Part})', '\\text{Discontinuous at all } x \\in \\mathbb{Z}'],
          ['\\tan x,\\; \\sec x', '\\text{Discontinuous at } x = (2n + 1)\\frac{\\pi}{2},\\; n \\in \\mathbb{Z}'],
          ['\\cot x,\\; \\csc x', '\\text{Discontinuous at } x = n\\pi,\\; n \\in \\mathbb{Z}'],
          ['\\operatorname{sgn}(x)\\;(\\text{Signum})', '\\text{Discontinuous at } x = 0 \\text{ only}'],
        ],
      },
      {
        id: 'c2_algebra_table',
        title: 'Algebra of Continuity at x = a (C = Continuous, DC = Discontinuous)',
        headers: ['\\text{Combination}', '\\text{Result at } x = a', '\\text{Condition / Action}'],
        rows: [
          ['C \\pm C', '\\text{Always Continuous}', '\\text{—}'],
          ['C \\times C', '\\text{Always Continuous}', '\\text{—}'],
          ['C / C', '\\text{Continuous}', '\\text{Provided denom } \\neq 0 \\text{ at } x = a'],
          ['C \\pm DC', '\\text{Always Discontinuous}', '\\text{No need to compute LHL/RHL!}'],
          ['C \\times DC,\\; C / DC,\\; DC \\pm DC,\\; DC \\times DC,\\; DC / DC', '\\text{May or May Not be Continuous}', '\\text{Always check LHL, RHL, } f(a)'],
        ],
      },
    ],
    examples: [
      {
        id: 'c2_ex_1',
        code: 'EX 2.1',
        title: 'Finding Parameters Using Continuity',
        questionText: 'If f(x) is continuous at x = 0, find k₁ and k₂:',
        questionMath: 'f(x) = \\begin{cases} \\dfrac{2\\sin((k_1 + 1)x) + \\sin((k_2 - 1)x)}{x}, & x < 0 \\\\[6pt] 4, & x = 0 \\\\[6pt] \\dfrac{2}{x}\\ln\\!\\left(\\dfrac{2 + k_1 x}{2 + k_2 x}\\right), & x > 0 \\end{cases}',
        steps: [
          {
            text: 'Compute LHL as x → 0⁻ using lim (sin ax)/x = a:',
            math: '\\text{LHL} = 2(k_1 + 1) + (k_2 - 1) = 2k_1 + k_2 + 1',
          },
          {
            text: 'Compute RHL as x → 0⁺ via ln(1 + t)/t = 1 or L’Hôpital:',
            math: '\\text{RHL} = \\lim_{x \\to 0^+} 2 \\cdot \\frac{\\ln(2 + k_1 x) - \\ln(2 + k_2 x)}{x} = 2\\left(\\frac{k_1}{2} - \\frac{k_2}{2}\\right) = k_1 - k_2',
          },
          {
            text: 'Equate LHL = RHL = f(0) = 4 and solve the two linear equations:',
            math: 'k_1 - k_2 = 4 \\quad\\text{and}\\quad 2k_1 + k_2 = 3 \\implies 3k_1 = 7',
          },
        ],
        answerMath: 'k_1 = \\frac{7}{3}, \\quad k_2 = -\\frac{5}{3}',
      },
    ],
  },

  // =========================================================================
  // SECTION 03: DIFFERENTIABILITY
  // =========================================================================
  {
    id: 'calc_sec_3',
    number: '03',
    title: 'Differentiability, Rolle’s & LMVT',
    summary:
      'LHD/RHD, 3 causes of non-differentiability, 3 solving approaches, product & modulus MCQ shortcuts, functional equations & Mean Value Theorems.',
    blocks: [
      {
        id: 'c3_def',
        kind: 'formula',
        title: 'Differentiability at a Point x = a',
        subtitle: 'Differentiable at x = a ⇔ unique non-vertical tangent (finite slope) exists',
        formulas: [
          {
            label: 'Right-Hand Derivative (RHD)',
            lhs: "\\text{RHD} = f'(a^+)",
            rhs: '\\lim_{h \\to 0^+} \\frac{f(a + h) - f(a)}{h}',
          },
          {
            label: 'Left-Hand Derivative (LHD)',
            lhs: "\\text{LHD} = f'(a^-)",
            rhs: '\\lim_{h \\to 0^+} \\frac{f(a - h) - f(a)}{-h}',
          },
          {
            label: 'Necessary & Sufficient Condition',
            lhs: 'f \\text{ differentiable at } x = a',
            separator: '⇔',
            rhs: "\\text{LHD} = \\text{RHD} = \\text{finite}",
          },
        ],
      },
      {
        id: 'c3_non_diff_trap',
        kind: 'trap',
        title: '3 Causes of Non-Differentiability & Implications',
        bullets: [
          { lead: '1. Discontinuity at x = a', text: 'Discontinuous ⇒ Non-differentiable (ALWAYS).' },
          { lead: '2. Sharp Corner', text: 'LHD and RHD are both finite, but LHD ≠ RHD (e.g. |x| at 0, |ln x| at 1).' },
          { lead: '3. Vertical Tangent', text: 'LHD and RHD both approach +∞ or −∞ (slope undefined).' },
          {
            lead: 'Core Implication Chain',
            text: 'Differentiable ⇒ Continuous (ALWAYS). Continuous ⇏ Differentiable. If LHD and RHD are BOTH finite (even if unequal), f is guaranteed continuous at x = a.',
          },
          {
            lead: 'Subtle Derivative Trap',
            text: 'f differentiable at a does NOT guarantee f\'(x) is continuous at a! Example: f(x) = x² sin(1/x), f(0)=0 has f\'(0)=0, yet f\'(x) oscillates at 0.',
          },
        ],
      },
      {
        id: 'c3_three_tiers',
        kind: 'strategy',
        title: '3-Tier Strategy for Differentiability Problems',
        bullets: [
          {
            lead: 'Tier 1: Basic Formula (LHD / RHD)',
            text: 'Always valid! Mandatory whenever oscillatory limits (sin(1/x)) or undefined forms appear.',
          },
          {
            lead: 'Tier 2: Direct Differentiation Shortcut',
            text: 'Differentiate branches and compare f\'(a⁻) and f\'(a⁺). Valid ONLY if: (a) f is verified continuous at a, AND (b) no oscillatory or undefined limit occurs.',
          },
          {
            lead: 'Tier 3: Product & Modulus Theorems',
            text: 'Fastest for MCQs! Use the 4 shortcuts below to skip LHD/RHD altogether.',
          },
        ],
      },
      {
        id: 'c3_product_modulus_tricks',
        kind: 'shortcut',
        title: 'Product & Modulus Tricks (Instant MCQ Time-Savers)',
        formulas: [
          {
            label: '1. Sum/Diff Rule',
            lhs: '\\text{Differentiable } \\pm \\text{ Non-Differentiable}',
            rhs: '\\text{Always Non-Differentiable}',
          },
          {
            label: '2. Product Trick 1 (Makes it Differentiable)',
            lhs: 'f \\text{ diff at } a \\text{ with } f(a)=0,\\; g \\text{ continuous at } a',
            separator: '⇒',
            rhs: 'f(x)\\cdot g(x) \\text{ is Differentiable at } a',
          },
          {
            label: '3. Product Trick 2 (Stays Non-Differentiable)',
            lhs: 'f \\text{ diff at } a \\text{ with } f(a)\\neq 0,\\; g \\text{ cont \\& non-diff at } a',
            separator: '⇒',
            rhs: 'f(x)\\cdot g(x) \\text{ is Non-Differentiable at } a',
          },
          {
            label: '4. Modulus |f(x)| Corner Rule (at roots f(c) = 0)',
            lhs: '|f(x)| \\text{ is differentiable at } c',
            separator: '⇔',
            rhs: "f'(c) = 0 \\;(\\text{non-diff if } f'(c) \\neq 0)",
          },
        ],
      },
      {
        id: 'c3_func_eq',
        kind: 'shortcut',
        title: 'Partial Differentiation Trick for Functional Equations',
        subtitle: 'Fastest way to solve f(x + y) = f(x) + f(y) + x²y + xy² etc.',
        bullets: [
          { lead: 'Step 1', text: 'Differentiate both sides partially with respect to y, treating x as a constant.' },
          { lead: 'Step 2', text: 'Substitute y = 0 (or the value where f\'(y) is given).' },
          { lead: 'Step 3', text: 'Solve the resulting ODE for f\'(x) and integrate to get f(x).' },
        ],
      },
      {
        id: 'c3_mvt',
        kind: 'formula',
        title: 'Rolle’s Theorem & Lagrange’s Mean Value Theorem (LMVT)',
        formulas: [
          {
            label: 'Rolle’s Theorem (Continuous [a,b], Diff (a,b), f(a) = f(b))',
            lhs: '\\exists\\, c \\in (a, b)',
            separator: ':',
            rhs: "f'(c) = 0",
          },
          {
            label: 'Root Corollary',
            lhs: '\\text{Between any two roots of } f(x) = 0',
            separator: '⇒',
            rhs: "\\exists \\text{ at least one root of } f'(x) = 0",
          },
          {
            label: 'LMVT (Continuous [a,b], Diff (a,b))',
            lhs: '\\exists\\, c \\in (a, b)',
            separator: ':',
            rhs: "f'(c) = \\frac{f(b) - f(a)}{b - a}",
          },
        ],
        note: 'Geometrically in LMVT, the tangent at c is parallel to the chord joining (a, f(a)) and (b, f(b)).',
      },
    ],
    examples: [
      {
        id: 'c3_ex_1',
        code: 'EX 3.1',
        title: 'Counting Points of Non-Differentiability Instantly',
        questionText: 'Find the number of points where the following function is non-differentiable:',
        questionMath: 'f(x) = (x - 1)|x - 3||x - 4|',
        steps: [
          { text: 'Identify suspicious points where any modulus vanishes: x = 3 and x = 4.' },
          { text: 'Check x = 3: (x − 1)|x − 4| is differentiable and equals 2 · 1 = 2 ≠ 0, while |x − 3| is non-differentiable ⇒ Non-differentiable at x = 3 (Product Trick 2).' },
          { text: 'Check x = 4: (x − 1)|x − 3| is differentiable and equals 3 · 1 = 3 ≠ 0, while |x − 4| is non-differentiable ⇒ Non-differentiable at x = 4.' },
        ],
        answerMath: '\\text{Total non-differentiable points} = 2 \\; (x = 3, 4)',
      },
    ],
  },

  // =========================================================================
  // SECTION 04: METHODS OF DIFFERENTIATION
  // =========================================================================
  {
    id: 'calc_sec_4',
    number: '04',
    title: 'Methods of Differentiation & Shortcuts',
    summary:
      'All standard & inverse trig derivatives, Chain/Product/Quotient rules, logarithmic, exponential conversion, parametric, infinite ladder, trig substitutions & inverse derivative shortcut.',
    blocks: [
      {
        id: 'c4_ln_abs_trap',
        kind: 'trap',
        title: 'Derivative of ln |x| Trap',
        formulas: [
          {
            label: 'Always 1/x (NEVER 1/|x|)',
            lhs: '\\frac{d}{dx}(\\ln |x|)',
            rhs: '\\frac{1}{x} \\quad (\\text{For } x < 0:\\; \\frac{1}{-x}\\cdot(-1) = \\frac{1}{x})',
          },
        ],
      },
      {
        id: 'c4_fundamental_rules',
        kind: 'formula',
        title: 'Fundamental Differentiation Rules',
        formulas: [
          {
            label: 'Product Rule',
            lhs: '\\frac{d}{dx}(u \\cdot v)',
            rhs: 'u\\frac{dv}{dx} + v\\frac{du}{dx}',
          },
          {
            label: 'Quotient Rule',
            lhs: '\\frac{d}{dx}\\left(\\frac{u}{v}\\right)',
            rhs: '\\frac{v\\frac{du}{dx} - u\\frac{dv}{dx}}{v^2}',
          },
          {
            label: 'Chain Rule (Peel outside to inside)',
            lhs: '\\frac{d}{dx} f(g(h(x)))',
            rhs: "f'(g(h(x))) \\cdot g'(h(x)) \\cdot h'(x)",
          },
          {
            label: 'Derivative of x^x (Memorize directly)',
            lhs: '\\frac{d}{dx}(x^x)',
            rhs: 'x^x(1 + \\ln x)',
          },
        ],
      },
      {
        id: 'c4_simplify_log',
        kind: 'strategy',
        title: 'Methods 1 & 2: Simplify First & Logarithmic Differentiation',
        bullets: [
          {
            lead: '1. Simplify Before Differentiating',
            text: 'Use log laws, a² − b², or trig half-angle identities before differentiating:',
            math: 'y = \\ln\\!\\left(e^x \\cdot \\frac{x - 1}{x + 1}\\right) = x + \\ln(x - 1) - \\ln(x + 1) \\implies y\' = 1 + \\frac{1}{x - 1} - \\frac{1}{x + 1} = \\frac{x^2 + 1}{x^2 - 1}',
          },
          {
            lead: '2. Logarithmic Differentiation for u(x)^{v(x)}',
            text: 'Take ln on both sides of y = [u(x)]^{v(x)}:',
            math: '\\ln y = v(x)\\ln u(x) \\implies \\frac{1}{y}\\frac{dy}{dx} = v\'(x)\\ln u(x) + v(x)\\frac{u\'(x)}{u(x)}',
          },
        ],
      },
      {
        id: 'c4_exp_conversion',
        kind: 'shortcut',
        title: 'Exponential Conversion Trick for Sums like x^y + y^x = c',
        subtitle: 'You CANNOT take ln directly across a sum or difference!',
        formulas: [
          {
            label: 'Rewrite Every Term First',
            lhs: 'a^b',
            rhs: 'e^{b \\ln a}',
          },
          {
            label: 'Sum Pattern Conversion',
            lhs: 'x^y + y^x = 20',
            separator: '⇒',
            rhs: 'e^{y \\ln x} + e^{x \\ln y} = 20',
          },
        ],
      },
      {
        id: 'c4_parametric',
        kind: 'formula',
        title: 'Method 3: Parametric Differentiation (1st & 2nd Order)',
        subtitle: 'Given x = f(t) and y = g(t)',
        formulas: [
          {
            label: 'First Order Derivative',
            lhs: '\\frac{dy}{dx}',
            rhs: '\\frac{dy/dt}{dx/dt}',
          },
          {
            label: 'Second Order Derivative',
            lhs: '\\frac{d^2 y}{dx^2}',
            rhs: '\\frac{d}{dt}\\!\\left(\\frac{dy}{dx}\\right) \\cdot \\frac{dt}{dx} = \\frac{\\frac{d}{dt}(dy/dx)}{dx/dt}',
          },
        ],
      },
      {
        id: 'c4_parametric_trap',
        kind: 'trap',
        title: 'Parametric Second Derivative Trap',
        formulas: [
          {
            label: 'NEVER divide y\'\'(t) by x\'\'(t)!',
            lhs: '\\frac{d^2 y}{dx^2} \\neq \\frac{d^2 y / dt^2}{d^2 x / dt^2}',
          },
        ],
        note: 'Never forget to multiply by dt/dx = 1/(dx/dt) when differentiating dy/dx (which is in terms of t) with respect to x.',
      },
      {
        id: 'c4_infinite_ladder',
        kind: 'shortcut',
        title: 'Method 4: Implicit Differentiation & Infinite Ladder Shortcut',
        formulas: [
          {
            label: 'Infinite Square-Root Ladder y = √(f(x) + √(f(x) + …))',
            lhs: 'y = \\sqrt{f(x) + y} \\implies y^2 - y = f(x)',
            separator: '⇒',
            rhs: '\\frac{dy}{dx} = \\frac{f\'(x)}{2y - 1}',
          },
        ],
      },
      {
        id: 'c4_wrt_another',
        kind: 'formula',
        title: 'Method 6: Derivative of One Function w.r.t. Another',
        formulas: [
          {
            label: 'Formula',
            lhs: '\\frac{d(f(x))}{d(g(x))}',
            rhs: "\\frac{f'(x)}{g'(x)}",
          },
          {
            label: 'Quick Example (sin x w.r.t. ln x)',
            lhs: '\\frac{d(\\sin x)}{d(\\ln x)}',
            rhs: '\\frac{\\cos x}{1/x} = x\\cos x',
          },
        ],
      },
      {
        id: 'c4_inverse_deriv',
        kind: 'shortcut',
        title: 'Method 7: Inverse Function Derivative & 2nd Order',
        subtitle: 'Never waste time finding the explicit formula for f^{-1}!',
        formulas: [
          {
            label: 'First Order Inverse Derivative (g = f^{-1})',
            lhs: "f(g(x)) = x \\implies g'(x) = \\frac{1}{f'(g(x))}",
            separator: '⇒',
            rhs: "\\text{At } x=b \\text{ solve } f(a)=b \\text{ by inspection: } g'(b) = \\frac{1}{f'(a)}",
          },
          {
            label: 'Second Order Inverse Derivative',
            lhs: '\\frac{d^2 x}{dy^2}',
            rhs: '-\\left(\\frac{dy}{dx}\\right)^{-3} \\frac{d^2 y}{dx^2}',
          },
        ],
      },
    ],
    tables: [
      {
        id: 'c4_std_deriv_table',
        title: 'Master Table of Standard & Inverse Trig Derivatives',
        headers: ['f(x)', "f'(x)", '\\text{Trig } f(x)', "\\text{Trig } f'(x)"],
        rows: [
          ['c\\;(\\text{const})', '0', '\\sin x', '\\cos x'],
          ['x^n', 'n x^{n-1}', '\\cos x', '-\\sin x'],
          ['\\sqrt{x}', '\\dfrac{1}{2\\sqrt{x}}', '\\tan x', '\\sec^2 x'],
          ['\\dfrac{1}{x}', '-\\dfrac{1}{x^2}', '\\cot x', '-\\csc^2 x'],
          ['e^x', 'e^x', '\\sec x', '\\sec x \\tan x'],
          ['a^x\\;(a > 0)', 'a^x \\ln a', '\\csc x', '-\\csc x \\cot x'],
          ['\\ln x \\text{ or } \\ln|x|', '\\dfrac{1}{x}', '\\sin^{-1} x', '\\dfrac{1}{\\sqrt{1 - x^2}}'],
          ['\\log_a x', '\\dfrac{1}{x \\ln a}', '\\cos^{-1} x', '-\\dfrac{1}{\\sqrt{1 - x^2}}'],
          ['x^x', 'x^x(1 + \\ln x)', '\\tan^{-1} x', '\\dfrac{1}{1 + x^2}'],
          ['\\cot^{-1} x', '-\\dfrac{1}{1 + x^2}', '\\sec^{-1} x', '\\dfrac{1}{|x|\\sqrt{x^2 - 1}}'],
          ['\\csc^{-1} x', '-\\dfrac{1}{|x|\\sqrt{x^2 - 1}}', '\\text{—}', '\\text{—}'],
        ],
        tip: 'Memory Aid: ALL trig & inverse trig functions starting with "c" (cos, cot, csc, cos⁻¹, cot⁻¹, csc⁻¹) have NEGATIVE derivatives!',
      },
      {
        id: 'c4_trig_sub_table',
        title: 'Standard Trigonometric Substitutions for Differentiation',
        headers: ['\\text{Expression}', '\\text{Substitution}', '\\text{Resulting Simplification}'],
        rows: [
          ['\\sqrt{a^2 - x^2}', 'x = a\\sin\\theta \\text{ or } a\\cos\\theta', 'a\\cos\\theta \\text{ or } a\\sin\\theta'],
          ['\\sqrt{a^2 + x^2} \\text{ or } a^2 + x^2', 'x = a\\tan\\theta', 'a\\sec\\theta \\text{ or } a^2\\sec^2\\theta'],
          ['\\sqrt{x^2 - a^2}', 'x = a\\sec\\theta', 'a\\tan\\theta'],
          ['\\sqrt{\\dfrac{a+x}{a-x}} \\text{ or } \\sqrt{\\dfrac{a-x}{a+x}}', 'x = a\\cos 2\\theta', '\\cot\\theta \\text{ or } \\tan\\theta'],
        ],
      },
    ],
    examples: [
      {
        id: 'c4_ex_1',
        code: 'EX 4.1',
        title: 'Derivative of Inverse Function Without Finding f^{-1}',
        questionText: 'Find g\'(1) where g = f^{-1}:',
        questionMath: 'f(x) = e^x + x',
        steps: [
          { text: 'Solve f(a) = 1 by inspection:', math: 'f(0) = e^0 + 0 = 1 \\implies g(1) = 0' },
          { text: 'Differentiate f(x) and evaluate at a = 0:', math: "f'(x) = e^x + 1 \\implies f'(0) = e^0 + 1 = 2" },
          { text: 'Apply the inverse derivative formula:', math: "g'(1) = \\frac{1}{f'(g(1))} = \\frac{1}{f'(0)}" },
        ],
        answerMath: "g'(1) = \\frac{1}{2}",
      },
    ],
  },

  // =========================================================================
  // SECTION 05: AAI ATC EXAM REVISION & MASTER CHEAT SHEET
  // =========================================================================
  {
    id: 'calc_sec_5',
    number: '05',
    title: 'AAI ATC Quick Pattern & Trap Sheet',
    summary:
      'Quickest MCQ pattern-recognition decision matrix and the Top 8 differential calculus mistakes to avoid.',
    blocks: [
      {
        id: 'c5_top8_traps',
        kind: 'trap',
        title: 'Top 8 Common Mistakes to Avoid in AAI ATC',
        bullets: [
          { lead: '1. Forgetting e in 1^∞ limits', text: 'lim (f − 1)g is the EXPONENT of e, not the final answer!' },
          { lead: '2. Degrees in sin x/x', text: 'Always convert degrees to radians (× π/180).' },
          { lead: '3. Applying L’Hôpital when NOT 0/0 or ∞/∞', text: 'Always verify the indeterminate form first!' },
          { lead: '4. Partial Limit Substitution', text: 'Never plug the limit into only one term of a sum or difference.' },
          { lead: '5. Checking only x ∈ ℤ for [g(x)]', text: 'Check where the inner expression g(x) ∈ ℤ, not merely x ∈ ℤ.' },
          { lead: '6. Assuming Continuous ⇒ Differentiable', text: 'Sharp corners (like |x| at 0) are continuous but NOT differentiable.' },
          { lead: '7. Writing d/dx ln|x| = 1/|x|', text: 'It is ALWAYS 1/x.' },
          { lead: '8. Parametric d²y/dx² = y\'\'(t)/x\'\'(t)', text: 'WRONG! Always differentiate dy/dx w.r.t. t and divide by dx/dt.' },
        ],
      },
      {
        id: 'c5_rapid_recall',
        kind: 'shortcut',
        title: '5-Second Rapid Recall Formulas',
        formulas: [
          { label: 'Infinite Radical Ladder', lhs: 'y = \\sqrt{f(x) + \\sqrt{f(x) + \\dots}}', rhs: "\\frac{dy}{dx} = \\frac{f'(x)}{2y - 1}" },
          { label: 'Inverse Derivative at y = b', lhs: 'g = f^{-1},\\; f(a) = b', rhs: "g'(b) = \\frac{1}{f'(a)}" },
          { label: '1^∞ Form', lhs: '\\lim [f(x)]^{g(x)}', rhs: 'e^{\\lim (f(x) - 1)g(x)}' },
          { label: 'Cosine Quadratic Limit', lhs: '\\lim_{x \\to 0} \\frac{1 - \\cos ax}{x^2}', rhs: '\\frac{a^2}{2}' },
        ],
      },
    ],
    tables: [
      {
        id: 'c5_mcq_matrix',
        title: 'Quickest MCQ Pattern-Recognition Decision Matrix',
        headers: ['\\text{Question Pattern}', '\\text{Fastest Solving Method}'],
        rows: [
          ['\\lim_{x\\to 0} \\dfrac{\\text{trig/exp/log}}{x^k}\\;(0/0)', '\\text{Standard limits } \\left(\\frac{\\sin x}{x}=1,\\; \\frac{1-\\cos x}{x^2}=\\frac{1}{2},\\; \\frac{e^x-1}{x}=1\\right) \\text{ OR L’Hôpital}'],
          ['\\lim_{x\\to\\infty} \\dfrac{\\text{Polynomial / Radical}}{\\text{Polynomial / Radical}}', '\\text{Law of Love: compare highest powers; ratio of leading coeffs if equal}'],
          ['\\lim_{x\\to a} [f(x)]^{g(x)}\\;(1^\\infty)', '\\text{Immediately apply } e^{\\lim (f(x)-1)g(x)}'],
          ['\\text{Limit has } u(x)^{v(x)} \\text{ inside } 0/0', '\\text{Convert } u^v = e^{v\\ln u} \\text{ and expand } \\ln(1+t)'],
          ['\\text{Unknown } a,b \\text{ with finite limit}', '\\text{Force numerator} = 0 \\text{ wherever denom} = 0, \\text{ then L’Hôpital}'],
          ['\\text{Continuity with } [g(x)],\\; |g(x)|', '\\text{Check ONLY Suspicious Points: branch changes, denom}=0,\\; g(x)\\in\\mathbb{Z}'],
          ['\\text{Diff of } (x-a)|x-a| \\text{ at } x=a', '(x-a)=0 \\text{ \\& diff, } |x-a| \\text{ cont} \\implies \\text{Differentiable at } a'],
          ['\\text{Diff of } (x-b)|x-a|\\;(b\\neq a)', '(x-b)\\neq 0 \\text{ at } a,\\; |x-a| \\text{ non-diff} \\implies \\text{Non-diff at } a'],
          ['\\text{Derivative of } f^{-1}(x) \\text{ at } x=b', "\\text{Find } a \\text{ with } f(a)=b \\text{ by inspection; answer } 1/f'(a)"],
          ['y = \\sqrt{f(x)+\\sqrt{f(x)+\\dots}}', "\\dfrac{dy}{dx} = \\dfrac{f'(x)}{2y - 1}"],
        ],
      },
    ],
    examples: [],
  },
];
