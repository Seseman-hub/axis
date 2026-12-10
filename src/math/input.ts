
export function normalizeMathInput(expression: string): string {
  return expression
    .trim()
    .replace(/[×·⋅]/g, '*')
    .replace(/[÷⁄]/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/τ/g, 'tau')
    .replace(/[φϕ]/g, 'phi')
    .replace(/ℯ/g, 'e')
    .replace(/\bln(?=\s*\()/g, 'log')
    .replace(/⁰/g, '^0')
    .replace(/¹/g, '^1')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/⁵/g, '^5')
    .replace(/⁶/g, '^6')
    .replace(/⁷/g, '^7')
    .replace(/⁸/g, '^8')
    .replace(/⁹/g, '^9');
}
