import { all, create } from 'mathjs';

const math = create(all);

export interface IntegrationResult {
  value: number;
  intervals: number;
  isValid: boolean;
  error?: string;
}

export function numericalIntegrate(
  expression: string,
  variable: string,
  lower: number,
  upper: number,
  intervals = 1000,
): IntegrationResult {
  try {
    if (!Number.isFinite(lower) || !Number.isFinite(upper)) {
      throw new Error('Bounds must be finite.');
    }

    if (!Number.isInteger(intervals) || intervals < 2) {
      throw new Error('Intervals must be an integer of at least 2.');
    }

    if (intervals % 2 !== 0) intervals++;

    const compiled = math.compile(expression);
    const step = (upper - lower) / intervals;

    const evaluate = (x: number) => {
      const value = compiled.evaluate({ [variable]: x });

      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error('Expression produced an invalid value.');
      }

      return value;
    };

    let sum = evaluate(lower) + evaluate(upper);

    for (let i = 1; i < intervals; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * evaluate(lower + i * step);
    }

    return {
      value: (sum * step) / 3,
      intervals,
      isValid: true,
    };
  } catch (error) {
    return {
      value: 0,
      intervals,
      isValid: false,
      error: error instanceof Error ? error.message : 'Integration failed.',
    };
  }
}
