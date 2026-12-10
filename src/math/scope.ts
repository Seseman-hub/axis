
import type { MathEnvironment } from './environment';
import { MATH_CONSTANTS } from './constants';

export function createMathScope(
  variables: MathEnvironment = {}
) {
  return {
    ...MATH_CONSTANTS,
    ...variables
  };
}
