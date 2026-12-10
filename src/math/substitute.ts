
import { all, create } from 'mathjs';

const math = create(all);

export function substituteVariables(
  expression: string,
  variables: Record<string, number>
): string {
  const node = math.parse(expression);
  const replacements = Object.entries(variables).map(
    ([name, value]) => ({
      l: name,
      r: String(value)
    })
  );

  return math.simplify(node, replacements).toString();
}
