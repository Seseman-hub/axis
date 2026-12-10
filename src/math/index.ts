
export { evaluateExpression } from './engine';
export type { EvaluationResult } from './engine';

export {
  createEnvironment,
  defaultEnvironment
} from './environment';

export type { MathEnvironment } from './environment';

export { MATH_CONSTANTS } from './constants';
export { formatNumber } from './format';
export { validateExpression } from './validate';
export type { ValidationResult, ValidationStatus } from './validate';
export { createMathScope } from './scope';
export { BUILT_IN_SYMBOLS } from './symbols';
export { simplifyExpression } from './simplify';
export { differentiateExpression } from './calculus';
export { substituteVariables } from './substitute';
export { analyzeExpression } from './analysis';
export { numericalIntegrate } from './integration';
export { approximateLimit } from './limits';
export { solveEquation } from './equations';
export { normalizeMathInput } from './input';