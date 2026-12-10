
import { all, create } from 'mathjs';

const math = create(all);

export interface ExpressionAnalysis {
  expression: string;
  simplified: string;
  symbols: string[];
  isValid: boolean;
  error?: string;
}

export function analyzeExpression(
  expression: string
): ExpressionAnalysis {
  try {
    const node = math.parse(expression);
    const symbols = new Set<string>();

    node.traverse((child) => {
      if (child.type === 'SymbolNode') {
        const symbol = child.toString();

        if (
          !['pi', 'e', 'tau', 'phi'].includes(symbol) &&
          !math[ symbol as keyof typeof math ]
        ) {
          symbols.add(symbol);
        }
      }
    });

    return {
      expression,
      simplified: math.simplify(node).toString(),
      symbols: [...symbols].sort(),
      isValid: true
    };
  } catch (error) {
    return {
      expression,
      simplified: '',
      symbols: [],
      isValid: false,
      error: error instanceof Error ? error.message : 'Analysis failed.'
    };
  }
}
