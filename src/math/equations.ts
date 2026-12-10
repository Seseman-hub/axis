import { all, create } from 'mathjs';

const math = create(all);

export interface EquationResult {
  root: number;
  iterations: number;
  isValid: boolean;
  error?: string;
}

export function solveEquation(
  expression: string,
  variable: string,
  lower: number,
  upper: number,
  tolerance = 1e-10,
  maxIterations = 200,
): EquationResult {
  try {
    const compiled = math.compile(expression);

    const evaluate = (x: number) => {
      const value = compiled.evaluate({ [variable]: x });

      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error('Invalid function value.');
      }

      return value;
    };

    let a = lower;
    let b = upper;
    let fa = evaluate(a);
    const fb = evaluate(b);

    if (fa === 0) {
      return { root: a, iterations: 0, isValid: true };
    }

    if (fb === 0) {
      return { root: b, iterations: 0, isValid: true };
    }

    if (fa * fb > 0) {
      throw new Error('The interval does not bracket a root.');
    }

    for (let i = 1; i <= maxIterations; i++) {
      const middle = (a + b) / 2;
      const fm = evaluate(middle);

      if (Math.abs(fm) < tolerance || (b - a) / 2 < tolerance) {
        return {
          root: middle,
          iterations: i,
          isValid: true,
        };
      }

      if (fa * fm < 0) {
        b = middle;
      } else {
        a = middle;
        fa = fm;
      }
    }

    throw new Error('Maximum iterations reached.');
  } catch (error) {
    return {
      root: 0,
      iterations: 0,
      isValid: false,
      error: error instanceof Error ? error.message : 'Equation solving failed.',
    };
  }
}
