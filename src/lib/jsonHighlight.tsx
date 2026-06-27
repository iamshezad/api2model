import { Fragment, type ReactNode } from "react";

type TokenType = "key" | "string" | "number" | "boolean" | "null" | "bracket" | "colon" | "plain";

interface Token {
  type: TokenType;
  text: string;
}

const TOKEN_CLASS: Record<TokenType, string> = {
  key: "json-key",
  string: "json-string",
  number: "json-number",
  boolean: "json-boolean",
  null: "json-null",
  bracket: "json-bracket",
  colon: "json-colon",
  plain: "",
};

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    const rest = line.slice(i);
    const ws = rest.match(/^\s+/);
    if (ws) {
      tokens.push({ type: "plain", text: ws[0] });
      i += ws[0].length;
      continue;
    }

    if (rest.startsWith('"')) {
      const match = rest.match(/^"([^"\\]|\\.)*"/);
      if (match) {
        const text = match[0];
        const after = line.slice(i + text.length).match(/^\s*:/);
        tokens.push({ type: after ? "key" : "string", text });
        i += text.length;
        continue;
      }
    }

    if (/^[{}\[\],]/.test(rest)) {
      tokens.push({ type: "bracket", text: rest[0] });
      i += 1;
      continue;
    }

    if (rest.startsWith(":")) {
      tokens.push({ type: "colon", text: ":" });
      i += 1;
      continue;
    }

    if (/^-?\d/.test(rest)) {
      const match = rest.match(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      if (match) {
        tokens.push({ type: "number", text: match[0] });
        i += match[0].length;
        continue;
      }
    }

    if (rest.startsWith("true") || rest.startsWith("false")) {
      const word = rest.startsWith("true") ? "true" : "false";
      tokens.push({ type: "boolean", text: word });
      i += word.length;
      continue;
    }

    if (rest.startsWith("null")) {
      tokens.push({ type: "null", text: "null" });
      i += 4;
      continue;
    }

    tokens.push({ type: "plain", text: rest[0] });
    i += 1;
  }

  return tokens;
}

export function highlightJsonLines(formatted: string): ReactNode[][] {
  return formatted.split("\n").map((line) => {
    const tokens = tokenizeLine(line);
    return tokens.map((token, idx) => (
      <Fragment key={idx}>
        {token.type === "plain" ? (
          token.text
        ) : (
          <span className={TOKEN_CLASS[token.type]}>{token.text}</span>
        )}
      </Fragment>
    ));
  });
}
