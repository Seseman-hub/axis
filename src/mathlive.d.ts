import type { DetailedHTMLProps, HTMLAttributes } from 'react';

interface MathFieldElement extends HTMLElement {
  value: string;
  getValue(format: string): string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': DetailedHTMLProps<
        HTMLAttributes<MathFieldElement>,
        MathFieldElement
      > & {
        mathVirtualKeyboardPolicy?: 'auto' | 'manual' | 'sandboxed';
      };
    }
  }
}
