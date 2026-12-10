
import { describe, expect, it } from 'vitest';
import { normalizeMathInput } from './input';
import { validateExpression } from './validate';
import { evaluateExpression } from './engine';

describe('Mathematical input normalization', () => {
  it('normalizes multiplication and division', () => {
    expect(normalizeMathInput('2 × 3 ÷ 4')).toBe('2 * 3 / 4');
  });

  it('normalizes mathematical constants', () => {
    expect(normalizeMathInput('π + τ + φ')).toBe('pi + tau + phi');
  });

  it('normalizes superscript digits', () => {
    expect(normalizeMathInput('x² + x³')).toBe('x^2 + x^3');
  });

  it('preserves ordinary mathematical syntax', () => {
    expect(normalizeMathInput('sqrt(25) + 3^2')).toBe('sqrt(25) + 3^2');
  });
});

describe('Expression validation', () => {
  it('accepts valid expressions', () => {
    expect(validateExpression('2 + 2').status).toBe('valid');
  });

  it('detects empty expressions', () => {
    expect(validateExpression('').status).toBe('empty');
  });

  it('detects incomplete expressions', () => {
    expect(validateExpression('2 +').status).toBe('incomplete');
  });

  it('rejects invalid expressions', () => {
    expect(validateExpression('2 + * 3').status).toBe('invalid');
  });
});

describe('Expression evaluation', () => {
  it('evaluates arithmetic', () => {
    expect(evaluateExpression('2 + 2').value).toBe(4);
  });

  it('evaluates powers', () => {
    expect(evaluateExpression('2^8').value).toBe(256);
  });

  it('evaluates square roots', () => {
    expect(evaluateExpression('sqrt(144)').value).toBe(12);
  });

  it('evaluates trigonometric expressions', () => {
    expect(evaluateExpression('sin(pi / 2)').value).toBeCloseTo(1);
  });
});
