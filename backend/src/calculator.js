const PRECEDENCE = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2
};

function isOperator(token) {
  return token in PRECEDENCE;
}

function isNumber(token) {
  return /^-?\d+(\.\d+)?$/.test(token);
}

function normalizeExpression(expression) {
  return expression
    .replace(/x/g, '*')
    .replace(/÷/g, '/')
    .replace(/\s+/g, '');
}

function tokenize(expression) {
  const tokens = [];
  let currentNumber = '';

  for (let i = 0; i < expression.length; i += 1) {
    const char = expression[i];

    if (/\d|\./.test(char)) {
      currentNumber += char;
      continue;
    }

    if (char === '-' && (i === 0 || isOperator(expression[i - 1]))) {
      currentNumber += char;
      continue;
    }

    if (currentNumber !== '') {
      tokens.push(currentNumber);
      currentNumber = '';
    }

    if (isOperator(char) || char === '%') {
      tokens.push(char);
    } else {
      throw new Error(`Invalid character: ${char}`);
    }
  }

  if (currentNumber !== '') {
    tokens.push(currentNumber);
  }

  return tokens;
}

function applyPercent(tokens) {
  return tokens.map((token, index) => {
    if (token !== '%') {
      return token;
    }

    const prev = tokens[index - 1];
    if (!prev || !isNumber(prev)) {
      throw new Error('Invalid use of percent');
    }

    return '/100';
  });
}

function toRpn(tokens) {
  const output = [];
  const operators = [];

  tokens.forEach((token) => {
    if (isNumber(token)) {
      output.push(token);
      return;
    }

    if (token === '/100') {
      output.push('100');
      operators.push('/');
      return;
    }

    if (isOperator(token)) {
      while (
        operators.length > 0 &&
        isOperator(operators.at(-1)) &&
        PRECEDENCE[operators.at(-1)] >= PRECEDENCE[token]
      ) {
        output.push(operators.pop());
      }
      operators.push(token);
      return;
    }

    throw new Error('Invalid expression');
  });

  while (operators.length > 0) {
    output.push(operators.pop());
  }

  return output;
}

function evaluateRpn(rpnTokens) {
  const stack = [];

  rpnTokens.forEach((token) => {
    if (isNumber(token)) {
      stack.push(Number(token));
      return;
    }

    const right = stack.pop();
    const left = stack.pop();

    if (left === undefined || right === undefined) {
      throw new Error('Malformed expression');
    }

    switch (token) {
      case '+':
        stack.push(left + right);
        break;
      case '-':
        stack.push(left - right);
        break;
      case '*':
        stack.push(left * right);
        break;
      case '/':
        if (right === 0) {
          throw new Error('Division by zero');
        }
        stack.push(left / right);
        break;
      default:
        throw new Error('Unknown operator');
    }
  });

  if (stack.length !== 1) {
    throw new Error('Malformed expression');
  }

  return stack[0];
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    throw new Error('Invalid result');
  }

  const rounded = Number(value.toFixed(12));
  return rounded.toString();
}

export function calculate(expression) {
  if (typeof expression !== 'string' || expression.trim() === '') {
    throw new Error('Expression must be a non-empty string');
  }

  const normalized = normalizeExpression(expression);
  const tokens = tokenize(normalized);
  const withPercent = applyPercent(tokens);
  const rpn = toRpn(withPercent);
  const result = evaluateRpn(rpn);
  return formatNumber(result);
}
