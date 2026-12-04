const KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'debugger', 'default', 'delete', 'do', 'else', 'export', 'extends', 'finally',
  'for', 'from', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
  'of', 'return', 'static', 'super', 'switch', 'this', 'throw', 'try', 'typeof',
  'var', 'void', 'while', 'with', 'yield', 'as', 'interface', 'type', 'implements',
  // SQL keywords
  'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
  'DELETE', 'CREATE', 'TABLE', 'ALTER', 'ADD', 'COLUMN', 'DROP', 'INDEX',
  'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'UNIQUE', 'NOT', 'NULL', 'CHECK',
  'DEFAULT', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'ON', 'AND',
  'OR', 'ORDER', 'BY', 'DESC', 'ASC', 'GROUP', 'LIMIT', 'BEGIN', 'COMMIT',
  'ROLLBACK', 'TRANSACTION', 'ISOLATION', 'LEVEL', 'SERIALIZABLE', 'EXPLAIN',
  'ANALYZE', 'CASCADE',
  // Dockerfile / YAML / HTTP
  'RUN', 'COPY', 'WORKDIR', 'EXPOSE', 'CMD', 'ENV', 'GET', 'POST', 'PUT',
  'PATCH', 'OPTIONS', 'HEAD',
]);

const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);

const BUILTINS = new Set([
  'console', 'process', 'Buffer', 'Promise', 'Math', 'JSON', 'Object', 'Array',
  'Map', 'Set', 'Date', 'Error', 'Response', 'Request', 'URL', 'URLSearchParams',
  'AbortController', 'BroadcastChannel', 'FormData', 'WebSocket', 'React',
  'require', 'module', 'exports', 'window', 'document', 'localStorage',
  'sessionStorage', 'navigator', 'fetch', 'setTimeout', 'setInterval',
  'clearTimeout', 'clearInterval', 'setImmediate', 'queueMicrotask',
  'useState', 'useEffect', 'useContext', 'useReducer', 'useRef', 'useMemo',
  'useCallback', 'useLayoutEffect', 'useImperativeHandle', 'useDebugValue',
  'useId', 'useTransition', 'useDeferredValue', 'useSyncExternalStore',
  'useInsertionEffect', 'useEffectEvent', 'useOptimistic', 'useActionState', 'use',
  'describe', 'it', 'test', 'expect', 'vi',
]);

export function detectCodeLanguage(code) {
  if (!code || typeof code !== 'string') return 'Code';
  const trimmed = code.trim();

  if (/\b(SELECT|CREATE TABLE|INSERT INTO|UPDATE\s+\w+\s+SET|BEGIN;)\b/i.test(trimmed)) {
    return 'SQL';
  }
  if (/^(FROM\s+\w+|services:\s*$|openapi:\s|name:\s)/m.test(trimmed) && !trimmed.includes('import ')) {
    return trimmed.includes('FROM ') && trimmed.includes('WORKDIR') ? 'Dockerfile' : 'YAML / Config';
  }
  if (/\bproxy_pass\b|\bserver_name\b/.test(trimmed)) {
    return 'Nginx Config';
  }
  if (/^(GET|POST|PUT|PATCH|DELETE|HTTP\/1\.1)\s+\//m.test(trimmed) && !trimmed.includes('fetch(')) {
    return 'HTTP';
  }
  if ((trimmed.startsWith('{') || trimmed.startsWith('[')) && /"\w+"\s*:/.test(trimmed)) {
    return 'JSON';
  }
  if (/^(#|npm |npx |node |pm2 |docker |pwd$|ls |cd |mkdir |SET |HSET |LPUSH |SADD |ZADD |XADD )/m.test(trimmed) && !trimmed.includes('const ')) {
    return 'CLI / Commands';
  }
  if (/\|\s*\n\s*v\b/m.test(trimmed) || trimmed.includes('<---->')) {
    return 'Architecture';
  }
  if (/<[A-Z][A-Za-z0-9]*[\s/>]|<>|<\//.test(trimmed)) {
    return 'JSX';
  }
  return 'JavaScript';
}

function readQuoted(code, start, quote) {
  let i = start + 1;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) {
      i += 1;
      break;
    }
    if (ch === '\n' && quote !== '`') {
      break;
    }
    i += 1;
  }
  return { type: 'string', value: code.slice(start, i), next: i };
}

/**
 * Single-pass, XSS-safe tokenizer that returns lines of typed tokens.
 */
export function tokenizeCodeLines(code) {
  if (!code || typeof code !== 'string') return [];

  const tokens = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // Line comments: // ... or -- ... or # ... at line start
    if (ch === '/' && next === '/') {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? len : end;
      tokens.push({ type: 'comment', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    if (ch === '-' && next === '-' && (i === 0 || code[i - 1] === '\n' || code[i - 1] === ' ')) {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? len : end;
      tokens.push({ type: 'comment', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    if (ch === '#' && (i === 0 || code[i - 1] === '\n') && next !== 'i') {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? len : end;
      tokens.push({ type: 'comment', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // Block comments: /* ... */
    if (ch === '/' && next === '*') {
      const closeIdx = code.indexOf('*/', i + 2);
      const stop = closeIdx === -1 ? len : closeIdx + 2;
      tokens.push({ type: 'comment', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // Strings & template literals
    if (ch === '"' || ch === "'" || ch === '`') {
      const res = readQuoted(code, i, ch);
      tokens.push({ type: res.type, value: res.value });
      i = res.next;
      continue;
    }

    // JSX tags like <Component, </div, <>
    if (ch === '<') {
      if (next === '>') {
        tokens.push({ type: 'tag', value: '<>' });
        i += 2;
        continue;
      }
      if (next === '/' && code[i + 2] === '>') {
        tokens.push({ type: 'tag', value: '</>' });
        i += 3;
        continue;
      }
      const tagMatch = code.slice(i).match(/^<\/?[A-Za-z][A-Za-z0-9_.]*/);
      if (tagMatch) {
        tokens.push({ type: 'tag', value: tagMatch[0] });
        i += tagMatch[0].length;
        continue;
      }
    }

    if (ch === '/' && next === '>') {
      tokens.push({ type: 'tag', value: '/>' });
      i += 2;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z_$]/.test(code[i - 1]))) {
      const numMatch = code.slice(i).match(/^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)/);
      if (numMatch) {
        tokens.push({ type: 'number', value: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    // Identifiers / Keywords / Functions
    if (/[A-Za-z_$]/.test(ch)) {
      const idMatch = code.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$]*/);
      if (idMatch) {
        const word = idMatch[0];
        const after = code[i + word.length];
        let type = 'plain';

        if (KEYWORDS.has(word)) {
          type = 'keyword';
        } else if (LITERALS.has(word)) {
          type = 'literal';
        } else if (BUILTINS.has(word)) {
          type = 'builtin';
        } else if (after === '(') {
          type = 'function';
        } else if (/^[A-Z][A-Za-z0-9]*$/.test(word) && word.length > 1) {
          type = 'type';
        }

        tokens.push({ type, value: word });
        i += word.length;
        continue;
      }
    }

    // Whitespace / Newlines
    if (ch === '\n') {
      tokens.push({ type: 'newline', value: '\n' });
      i += 1;
      continue;
    }

    if (/[ \t\r]/.test(ch)) {
      const wsMatch = code.slice(i).match(/^[ \t\r]+/);
      tokens.push({ type: 'plain', value: wsMatch[0] });
      i += wsMatch[0].length;
      continue;
    }

    // Punctuation & operators
    if (/[{}()[\].,:;?+\-*/%=<>!&|^~@]/.test(ch)) {
      tokens.push({ type: 'punctuation', value: ch });
      i += 1;
      continue;
    }

    // Any other character
    tokens.push({ type: 'plain', value: ch });
    i += 1;
  }

  // Split flat token array into per-line arrays
  const lines = [[]];
  for (const token of tokens) {
    if (token.type === 'newline') {
      lines.push([]);
      continue;
    }
    if (token.value.includes('\n')) {
      const parts = token.value.split('\n');
      parts.forEach((part, idx) => {
        if (part.length > 0) {
          lines[lines.length - 1].push({ type: token.type, value: part });
        }
        if (idx < parts.length - 1) {
          lines.push([]);
        }
      });
    } else {
      lines[lines.length - 1].push(token);
    }
  }

  return lines;
}
