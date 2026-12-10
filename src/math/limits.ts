
import { all, create } from 'mathjs';

const math = create(all);

export interface LimitResult {
  value: number;
  isValid: boolean;
  error?: string;
}

export function approximateLimit(
  expression: string,
  variable: string,
  point: number,
  direction: 'left' | 'right' | 'both' = 'both'
): LimitResult {
  try {
    const compiled = math.compile(expression);

    const evaluate = (x: number) =>
      compiled.evaluate({ [variable]: x });

    const sample = (side: number) => {
      let previous: number | undefined;

      for (let i = 2; i <= 12; i++) {
        const distance = Math.pow(10, -i);
        const current = evaluate(point + side * distance);

        if (typeof current !== 'number' || !Number.isFinite(current)) {
          throw new Error('Limit could not be evaluated.');
        }

        if (
          previous !== undefined &&
          Math.abs(current - previous) < 1e-8
        ) {
          return current;
        }

        previous = current;
      }

      if (previous === undefined) {
        throw new Error('No valid limit samples.');
      }

      return previous;
    };

    const left = direction !== 'right' ? sample(-1) : undefined;
    const right = direction !== 'left' ? sample(1) : undefined;

    if (
      left !== undefined &&
      right !== undefined &&
      Math.abs(left - right) > 1e-6
    ) {
      throw new Error('The two-sided limit may not exist.');
    }

    return {
      value: left ?? right!,
      isValid: true
    };
  } catch (error) {
    return {
      value: 0,
      isValid: false,
      error: error instanceof Error ? error.message : 'Limit estimation failed.'
    };
  }
}
