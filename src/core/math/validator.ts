import { Question } from '../../types';

export interface ValidationResult {
  isValid: boolean;
  isCorrect: boolean;
  parsedInput: string;
  errorMessage?: string;
}

/**
 * Normalizes user input by trimming whitespace, removing thousands commas,
 * and handling optional leading '+' signs.
 */
export function normalizeInput(input: string): string {
  let cleaned = input.trim().replace(/,/g, '');
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  return cleaned;
}

/**
 * Validates a user's answer against a generated question with strict mathematical equivalence.
 */
export function validateAnswer(rawInput: string, question: Question): ValidationResult {
  const parsed = normalizeInput(rawInput);

  if (parsed.length === 0) {
    return {
      isValid: false,
      isCorrect: false,
      parsedInput: parsed,
      errorMessage: 'Answer cannot be empty.',
    };
  }

  // Check acceptable answers list first (direct exact string or alias match)
  if (question.acceptableAnswers.map(a => normalizeInput(a)).includes(parsed)) {
    return {
      isValid: true,
      isCorrect: true,
      parsedInput: parsed,
    };
  }

  // Integer verification
  if (question.format === 'integer') {
    const intRegex = /^-?\d+$/;
    if (!intRegex.test(parsed)) {
      return {
        isValid: false,
        isCorrect: false,
        parsedInput: parsed,
        errorMessage: 'Please enter a valid whole number.',
      };
    }

    try {
      const userVal = BigInt(parsed);
      const expectedVal = BigInt(normalizeInput(question.expectedAnswer));
      return {
        isValid: true,
        isCorrect: userVal === expectedVal,
        parsedInput: parsed,
      };
    } catch {
      return {
        isValid: false,
        isCorrect: false,
        parsedInput: parsed,
        errorMessage: 'Invalid integer conversion.',
      };
    }
  }

  // Decimal verification
  if (question.format === 'decimal') {
    const floatRegex = /^-?(\d+(\.\d*)?|\.\d+)$/;
    if (!floatRegex.test(parsed)) {
      return {
        isValid: false,
        isCorrect: false,
        parsedInput: parsed,
        errorMessage: 'Please enter a valid decimal number.',
      };
    }

    const userVal = parseFloat(parsed);
    const expectedVal = parseFloat(question.expectedAnswer);
    if (isNaN(userVal) || isNaN(expectedVal)) {
      return {
        isValid: false,
        isCorrect: false,
        parsedInput: parsed,
        errorMessage: 'Invalid numeric value.',
      };
    }

    const precision = question.decimalPrecision ?? 2;
    const tolerance = Math.pow(10, -precision) / 2;
    const isCorrect = Math.abs(userVal - expectedVal) <= tolerance;

    return {
      isValid: true,
      isCorrect,
      parsedInput: parsed,
    };
  }

  // Fallback direct trimmed equality
  const isMatch = parsed === normalizeInput(question.expectedAnswer);
  return {
    isValid: true,
    isCorrect: isMatch,
    parsedInput: parsed,
  };
}
