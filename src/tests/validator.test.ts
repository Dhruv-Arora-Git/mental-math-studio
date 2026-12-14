import { describe, it, expect } from 'vitest';
import { validateAnswer, normalizeInput } from '../core/math/validator';
import { Question } from '../types';

describe('Answer Validation and Normalization', () => {
  it('normalizes commas, whitespaces, and leading plus sign', () => {
    expect(normalizeInput('  1,218  ')).toBe('1218');
    expect(normalizeInput('+45')).toBe('45');
    expect(normalizeInput(' -7 ')).toBe('-7');
    expect(normalizeInput(' 0.50 ')).toBe('0.50');
  });

  const baseQuestion: Question = {
    id: 'test_1',
    categoryId: 'multiplication',
    subType: 'mul',
    displayKaTeX: '87 \\times 14',
    expectedAnswer: '1218',
    acceptableAnswers: ['1218'],
    format: 'integer',
    metadata: {},
  };

  it('validates exact integer matches', () => {
    const res1 = validateAnswer('1218', baseQuestion);
    expect(res1.isValid).toBe(true);
    expect(res1.isCorrect).toBe(true);

    const res2 = validateAnswer(' 1,218 ', baseQuestion);
    expect(res2.isValid).toBe(true);
    expect(res2.isCorrect).toBe(true);

    const resWrong = validateAnswer('1219', baseQuestion);
    expect(resWrong.isValid).toBe(true);
    expect(resWrong.isCorrect).toBe(false);
  });

  it('rejects invalid non-numerical formats', () => {
    const resEmpty = validateAnswer('  ', baseQuestion);
    expect(resEmpty.isValid).toBe(false);

    const resLetters = validateAnswer('12abc', baseQuestion);
    expect(resLetters.isValid).toBe(false);
  });

  it('correctly handles negative integer answers', () => {
    const negQuestion: Question = {
      id: 'test_neg',
      categoryId: 'subtraction',
      subType: 'sub',
      displayKaTeX: '5 - 12',
      expectedAnswer: '-7',
      acceptableAnswers: ['-7'],
      format: 'integer',
      metadata: {},
    };

    const res1 = validateAnswer('-7', negQuestion);
    expect(res1.isValid).toBe(true);
    expect(res1.isCorrect).toBe(true);

    const res2 = validateAnswer('7', negQuestion);
    expect(res2.isValid).toBe(true);
    expect(res2.isCorrect).toBe(false);
  });

  it('validates decimal precision answers with rounding tolerance', () => {
    const decQuestion: Question = {
      id: 'test_dec',
      categoryId: 'division',
      subType: 'dec',
      displayKaTeX: '10 \\div 3',
      expectedAnswer: '3.33',
      acceptableAnswers: ['3.33'],
      format: 'decimal',
      decimalPrecision: 2,
      metadata: {},
    };

    const res1 = validateAnswer('3.33', decQuestion);
    expect(res1.isValid).toBe(true);
    expect(res1.isCorrect).toBe(true);

    const res2 = validateAnswer('3.333', decQuestion);
    expect(res2.isValid).toBe(true);
    expect(res2.isCorrect).toBe(true); // Within half epsilon of 0.01

    const resWrong = validateAnswer('3.40', decQuestion);
    expect(resWrong.isValid).toBe(true);
    expect(resWrong.isCorrect).toBe(false);
  });
});
