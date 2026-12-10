
import { createElement, useEffect, useRef, useState } from 'react';
import 'mathlive';
import { evaluateExpression } from '../math';
import './ExpressionWorkspace.css';

interface ExpressionRow {
  id: number;
  expression: string;
  evaluation: string;
}

interface MathFieldElement extends HTMLElement {
  value: string;
  getValue(format: string): string;
}

interface MathFieldProps {
  value: string;
  label: string;
  onValueChange: (latex: string, ascii: string) => void;
}

function MathField({ value, label, onValueChange }: MathFieldProps) {
  const fieldRef = useRef<MathFieldElement | null>(null);

  useEffect(() => {
    const field = fieldRef.current;
    if (field && field.value !== value) {
      field.value = value;
    }
  }, [value]);

  return createElement('math-field', {
    ref: fieldRef,
    className: 'axis-math-field',
    'aria-label': label,
    mathVirtualKeyboardPolicy: 'auto',
    onInput: () => {
      const field = fieldRef.current;
      if (!field) return;

      onValueChange(
        field.getValue('latex'),
        field.getValue('ascii-math')
      );
    }
  });
}

export function ExpressionWorkspace() {
  const [rows, setRows] = useState<ExpressionRow[]>([
    { id: 1, expression: '2+2', evaluation: '2+2' }
  ]);

  const [nextId, setNextId] = useState(2);

  function updateExpression(id: number, latex: string, ascii: string) {
    setRows(current =>
      current.map(row =>
        row.id === id
          ? { ...row, expression: latex, evaluation: ascii }
          : row
      )
    );
  }

  function addExpression() {
    setRows(current => [
      ...current,
      { id: nextId, expression: '', evaluation: '' }
    ]);
    setNextId(current => current + 1);
  }

  function deleteExpression(id: number) {
    setRows(current => current.filter(row => row.id !== id));
  }

  return (
    <div className="expression-workspace">
      <div className="expression-heading">
        <div>
          <h1>Expressions</h1>
          <p>Enter and evaluate mathematical expressions.</p>
        </div>

        <button
          className="add-expression"
          type="button"
          onClick={addExpression}
        >
          + Add expression
        </button>
      </div>

      <div className="expression-list">
        {rows.map((row, index) => {
          const result = row.evaluation.trim()
            ? evaluateExpression(row.evaluation)
            : null;

          return (
            <article className="expression-card" key={row.id}>
              <div className="expression-card-header">
                <span>Expression {index + 1}</span>
                <button
                  className="delete-expression"
                  type="button"
                  onClick={() => deleteExpression(row.id)}
                >
                  Delete
                </button>
              </div>

              <MathField
                value={row.expression}
                label={`Mathematical expression ${index + 1}`}
                onValueChange={(latex, ascii) =>
                  updateExpression(row.id, latex, ascii)
                }
              />

              <div className="expression-result">
                {result?.isValid
                  ? `= ${result.formatted}`
                  : result?.error ?? 'Enter an expression'}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
