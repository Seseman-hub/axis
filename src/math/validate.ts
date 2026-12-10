
import { all, create } from 'mathjs';
import { normalizeMathInput } from './input';

const math = create(all);

export type ValidationStatus =
  | 'empty'
  | 'incomplete'
  | 'valid'
  | 'invalid';

export interface ValidationResult {
  isValid: boolean;
  status: ValidationStatus;
  error?: string;
}

function hasUnclosedGrouping(expression: string): boolean {
  const pairs: Record<string, string> = {
    ')': '(',
    ']': '[',
    '}': '{'
  };

  const stack: string[] = [];

  for (const character of expression) {
    if ('([{'.includes(character)) {
      stack.push(character);
    } else if (character in pairs) {
      if (stack.pop() !== pairs[character]) {
        return false;
      }
    }
  }

  return stack.length > 0;
}

function looksIncomplete(expression: string): boolean {
  const input = expression.trim();

  if (!input) return false;
  if (hasUnclosedGrouping(input)) return true;

  return /[+\-*/^,(]$/.test(input);
}

export function validateExpression(
  expression: string
): ValidationResult {
  const input = normalizeMathInput(expression);

  if (!input) {
    return {
      isValid: false,
      status: 'empty',
      error: 'Enter a mathematical expression.'
    };
  }

  try {
    math.parse(input);

    return {
      isValid: true,
      status: 'valid'
    };
  } catch (error) {
    const incomplete = looksIncomplete(input);

    return {
      isValid: false,
      status: incomplete ? 'incomplete' : 'invalid',
      error: incomplete
        ? 'Expression is incomplete.'
        : error instanceof Error
          ? error.message
          : 'Invalid mathematical expression.'
    };
  }
}
