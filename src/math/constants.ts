
export const MATH_CONSTANTS = {
  pi: Math.PI,
  e: Math.E,
  tau: 2 * Math.PI,
  phi: (1 + Math.sqrt(5)) / 2
} as const;

export type MathConstant = keyof typeof MATH_CONSTANTS;
