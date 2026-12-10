import { all, create } from 'mathjs';

const math = create(all);

export interface CalculusResult {
  expression: string;
  variable: string;
  result: string;
  isValid: boolean;
  error?: string;
}

export function differentiateExpression(
  expression: string,
  variable = 'x',
): CalculusResult {
  try {
    const derivative = math.derivative(expression, variable);

    return {
      expression,
      variable,
      result: derivative.toString(),
      isValid: true,
    };
  } catch (error) {
    return {
      expression,
      variable,
      result: '',
      isValid: false,
      error: error instanceof Error ? error.message : 'Differentiation failed.',
    };
  }
}
