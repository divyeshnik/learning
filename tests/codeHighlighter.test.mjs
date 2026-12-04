import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  detectCodeLanguage,
  tokenizeCodeLines,
} from '../src/utils/codeHighlighter.js';

describe('detectCodeLanguage', () => {
  it('handles empty or non-string input gracefully', () => {
    assert.equal(detectCodeLanguage(''), 'Code');
    assert.equal(detectCodeLanguage(null), 'Code');
    assert.equal(detectCodeLanguage(undefined), 'Code');
  });

  it('detects supported snippet languages accurately', () => {
    assert.equal(detectCodeLanguage('SELECT id, email FROM users WHERE active = true;'), 'SQL');
    assert.equal(detectCodeLanguage('FROM node:22-alpine\nWORKDIR /app\nCOPY . .'), 'Dockerfile');
    assert.equal(detectCodeLanguage('name: CI\non: [push]'), 'YAML / Config');
    assert.equal(detectCodeLanguage('server_name example.com;\nproxy_pass http://localhost:3000;'), 'Nginx Config');
    assert.equal(detectCodeLanguage('POST /api/users HTTP/1.1'), 'HTTP');
    assert.equal(detectCodeLanguage('{\n  "name": "devhub"\n}'), 'JSON');
    assert.equal(detectCodeLanguage('npm run build\nnode --test'), 'CLI / Commands');
    assert.equal(detectCodeLanguage('Client <----> Server'), 'Architecture');
    assert.equal(detectCodeLanguage('function Card() { return <Badge label="Hi" />; }'), 'JSX');
    assert.equal(detectCodeLanguage('const sum = (a, b) => a + b;'), 'JavaScript');
  });
});

describe('tokenizeCodeLines', () => {
  it('returns empty array for empty or non-string code', () => {
    assert.deepEqual(tokenizeCodeLines(''), []);
    assert.deepEqual(tokenizeCodeLines(null), []);
  });

  it('tokenizes keywords, strings, comments, numbers, builtins, and JSX tags', () => {
    const sample = [
      '// comment line',
      'const count = 42;',
      'const label = "hello";',
      'return <Button disabled={false} />;',
    ].join('\n');

    const lines = tokenizeCodeLines(sample);
    assert.equal(lines.length, 4);
    assert.equal(lines[0][0].type, 'comment');
    assert.ok(lines[1].some((t) => t.type === 'keyword' && t.value === 'const'));
    assert.ok(lines[1].some((t) => t.type === 'number' && t.value === '42'));
    assert.ok(lines[2].some((t) => t.type === 'string' && t.value === '"hello"'));
    assert.ok(lines[3].some((t) => t.type === 'tag' && t.value === '<Button'));
    assert.ok(lines[3].some((t) => t.type === 'literal' && t.value === 'false'));
  });

  it('preserves exact source characters across multiline strings and block comments', () => {
    const samples = [
      '/* multi\nline comment */\nconst sql = `SELECT *\nFROM users`;',
      '# shell comment\nconst hex = 0xFF;\n<><span>{value}</span></>',
      'function run(cb) {\n  return cb(1.5, "\\n");\n}\n',
    ];

    for (const code of samples) {
      const lines = tokenizeCodeLines(code);
      const reconstructed = lines
        .map((line) => line.map((token) => token.value).join(''))
        .join('\n');
      assert.equal(reconstructed, code);
    }
  });
});
