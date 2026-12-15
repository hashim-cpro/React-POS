const OPERATORS = { "+": "+", "-": "−", "−": "−", "*": "×", "×": "×", "/": "÷", "÷": "÷" };
const PRECEDENCE = { "+": 1, "−": 1, "×": 2, "÷": 2 };
const NUMBER_PATTERN = /^\d+(?:\.\d+)?/;

const apply = {
  "+": (a, b) => a + b,
  "−": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => (b === 0 ? NaN : a / b),
};

const longestFieldAt = (text, fields) =>
  [...fields]
    .sort((a, b) => b.name.length - a.name.length)
    .find((field) => text.toLowerCase().startsWith(field.name.toLowerCase()));

export const tokenizeFormula = (source, fields) => {
  const tokens = [];
  let rest = source;
  while (rest.length) {
    const trimmed = rest.trimStart();
    if (trimmed !== rest) {
      rest = trimmed;
      continue;
    }
    const field = longestFieldAt(rest, fields);
    const number = rest.match(NUMBER_PATTERN)?.[0];
    if (field) {
      tokens.push({ type: "field", id: field.id, text: field.name });
      rest = rest.slice(field.name.length);
    } else if (number) {
      tokens.push({ type: "number", value: Number(number), text: number });
      rest = rest.slice(number.length);
    } else if (OPERATORS[rest[0]]) {
      tokens.push({ type: "op", value: OPERATORS[rest[0]], text: OPERATORS[rest[0]] });
      rest = rest.slice(1);
    } else if (rest[0] === "(" || rest[0] === ")") {
      tokens.push({ type: "paren", value: rest[0], text: rest[0] });
      rest = rest.slice(1);
    } else {
      const word = rest.match(/^[^\s+\-−*×/÷()]+/)?.[0] ?? rest[0];
      tokens.push({ type: "unknown", text: word });
      rest = rest.slice(word.length);
    }
  }
  return tokens;
};

const toPostfix = (tokens) => {
  const output = [];
  const stack = [];
  let expectOperand = true;
  for (const token of tokens) {
    if (token.type === "unknown") throw new Error(`“${token.text}” is not a field`);
    if (token.type === "field" || token.type === "number") {
      if (!expectOperand) throw new Error("Put an operator between values");
      output.push(token);
      expectOperand = false;
    } else if (token.type === "op") {
      if (expectOperand) throw new Error(`Add a value before ${token.value}`);
      while (stack.length && stack.at(-1).type === "op" && PRECEDENCE[stack.at(-1).value] >= PRECEDENCE[token.value]) {
        output.push(stack.pop());
      }
      stack.push(token);
      expectOperand = true;
    } else if (token.value === "(") {
      if (!expectOperand) throw new Error("Put an operator before (");
      stack.push(token);
    } else {
      if (expectOperand) throw new Error("Add a value before )");
      while (stack.length && stack.at(-1).value !== "(") output.push(stack.pop());
      if (!stack.length) throw new Error("A ) has no matching (");
      stack.pop();
    }
  }
  if (expectOperand && tokens.length) throw new Error("The formula ends with an operator");
  while (stack.length) {
    const token = stack.pop();
    if (token.value === "(") throw new Error("A ( is not closed");
    output.push(token);
  }
  return output;
};

export const compileFormula = (source, fields) => {
  const tokens = tokenizeFormula(source ?? "", fields);
  if (!tokens.length) return { tokens, error: "Type a field name or a number", fieldIds: [] };
  try {
    const postfix = toPostfix(tokens);
    const fieldIds = [...new Set(tokens.filter((token) => token.type === "field").map((token) => token.id))];
    return { tokens, postfix, fieldIds, error: null };
  } catch (error) {
    return { tokens, error: error.message, fieldIds: [] };
  }
};

export const evaluateFormula = (compiled, valueOf) => {
  if (compiled.error) return null;
  const stack = [];
  for (const token of compiled.postfix) {
    if (token.type === "number") stack.push(token.value);
    else if (token.type === "field") {
      const value = valueOf(token.id);
      if (value === null || value === undefined || value === "" || Number.isNaN(Number(value))) return null;
      stack.push(Number(value));
    } else {
      const right = stack.pop();
      const left = stack.pop();
      stack.push(apply[token.value](left, right));
    }
  }
  const result = stack.pop();
  return Number.isFinite(result) ? result : null;
};

