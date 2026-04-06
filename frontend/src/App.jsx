import { useMemo, useState } from 'react';

const BUTTONS = [
  ['Clear', 'Backspace', '%', '÷'],
  ['7', '8', '9', 'x'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['+/-', '0', '.', '=']
];

const OPERATOR_SET = new Set(['+', '-', 'x', '÷']);

function App() {
  const [expression, setExpression] = useState('');
  const [loading, setLoading] = useState(false);

  const displayValue = useMemo(() => expression || '0', [expression]);

  const appendValue = (value) => {
    setExpression((prev) => {
      if (prev === 'Error') {
        return OPERATOR_SET.has(value) ? '' : value;
      }

      if (value === '.') {
        const current = getCurrentNumberToken(prev);
        if (current.includes('.')) {
          return prev;
        }
        if (prev === '' || OPERATOR_SET.has(prev.at(-1))) {
          return `${prev}0.`;
        }
      }

      if (OPERATOR_SET.has(value) && prev === '') {
        return value === '-' ? '-' : prev;
      }

      if (OPERATOR_SET.has(value) && OPERATOR_SET.has(prev.at(-1))) {
        return `${prev.slice(0, -1)}${value}`;
      }

      return `${prev}${value}`;
    });
  };

  const handleClear = () => setExpression('');

  const handleBackspace = () => {
    setExpression((prev) => prev.slice(0, -1));
  };

  const toggleSign = () => {
    setExpression((prev) => {
      if (prev === 'Error') {
        return '-';
      }

      if (!prev) {
        return '-';
      }

      const { start, token } = getCurrentNumberDetails(prev);
      if (!token) {
        return `${prev}-`;
      }

      if (token.startsWith('-')) {
        return `${prev.slice(0, start)}${token.slice(1)}`;
      }

      return `${prev.slice(0, start)}-${token}`;
    });
  };

  const handleEquals = async () => {
    if (!expression || expression === 'Error' || OPERATOR_SET.has(expression.at(-1))) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ expression })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Calculation failed');
      }

      setExpression(data.result);
    } catch (error) {
      setExpression('Error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onButtonClick = (label) => {
    if (loading) {
      return;
    }

    if (label === 'Clear') {
      handleClear();
      return;
    }

    if (label === 'Backspace') {
      handleBackspace();
      return;
    }

    if (label === '+/-') {
      toggleSign();
      return;
    }

    if (label === '=') {
      handleEquals();
      return;
    }

    appendValue(label);
  };

  return (
    <main className="app-shell">
      <section className="calculator">
        <div className="display" title={displayValue}>
          {loading ? 'Calculating...' : displayValue}
        </div>

        <div className="grid">
          {BUTTONS.flat().map((label) => (
            <button
              key={label}
              type="button"
              className={`btn ${label === '=' ? 'equals' : ''} ${label === 'Backspace' || label === 'Clear' ? 'compact-label' : ''}`}
              onClick={() => onButtonClick(label)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function getCurrentNumberToken(expression) {
  const details = getCurrentNumberDetails(expression);
  return details.token;
}

function getCurrentNumberDetails(expression) {
  let end = expression.length - 1;

  while (end >= 0 && expression[end] === '%') {
    end -= 1;
  }

  let start = end;
  while (start >= 0) {
    const char = expression[start];
    if (/[0-9.]/.test(char)) {
      start -= 1;
      continue;
    }

    if (char === '-' && (start === 0 || OPERATOR_SET.has(expression[start - 1]))) {
      start -= 1;
    }
    break;
  }

  const tokenStart = start + 1;
  const token = expression.slice(tokenStart, end + 1);
  return { start: tokenStart, token };
}

export default App;
