import { all, create } from 'mathjs';

const math = create(all);

export interface SymbolicResult {
  input: string;
  output: string;
  isValid: boolean;
  error?: string;
}

export function simplifyExpression(expression: string): SymbolicResult {
  try {
    const result = math.simplify(expression);

    return {
      input: expression,
      output: result.toString(),
      isValid: true,
    };
  } catch (error) {
    return {
      input: expression,
      output: '',
      isValid: false,
      error: error instanceof Error ? error.message : 'Simplification failed.',
    };
  }
}
