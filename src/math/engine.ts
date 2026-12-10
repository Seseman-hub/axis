
import { all, create, type MathNode } from 'mathjs';
import { MATH_CONSTANTS } from './constants';
import { createEnvironment, type MathEnvironment } from './environment';
import { formatNumber } from './format';
import { normalizeMathInput } from './input';
import { validateExpression, type ValidationStatus } from './validate';

const math = create(all);

export interface EvaluationResult {
  expression: string;
  value: number | string;
  formatted: string;
  isValid: boolean;
  status: ValidationStatus | 'evaluation-error';
  error?: string;
}

export function evaluateExpression(
  expression: string,
  variables: MathEnvironment = {}
): EvaluationResult {
  const input = normalizeMathInput(expression);
  const validation = validateExpression(input);

  if (!validation.isValid) {
    return {
      expression: input,
      value: '',
      formatted: '',
      isValid: false,
      status: validation.status,
      error: validation.error
    };
  }

  try {
    const node: MathNode = math.parse(input);

    const scope = {
      ...MATH_CONSTANTS,
      ...createEnvironment(variables)
    };

    const result = node.compile().evaluate(scope);

    if (typeof result === 'number') {
      if (!Number.isFinite(result)) {
        throw new Error('Result is not finite.');
      }

      return {
        expression: input,
        value: result,
        formatted: formatNumber(result),
        isValid: true,
        status: 'valid'
      };
    }

    return {
      expression: input,
      value: String(result),
      formatted: String(result),
      isValid: true,
      status: 'valid'
    };
  } catch (error) {
    return {
      expression: input,
      value: '',
      formatted: '',
      isValid: false,
      status: 'evaluation-error',
      error: error instanceof Error
        ? error.message
        : 'Unable to evaluate expression.'
    };
  }
}
