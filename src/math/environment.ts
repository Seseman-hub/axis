
export type MathEnvironment = Record<string, number>;

export const defaultEnvironment: MathEnvironment = {
  x: 0,
  y: 0,
  z: 0
};

export function createEnvironment(
  variables: MathEnvironment = {}
): MathEnvironment {
  return {
    ...defaultEnvironment,
    ...variables
  };
}
