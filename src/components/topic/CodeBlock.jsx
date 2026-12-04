import { useMemo } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { detectCodeLanguage, tokenizeCodeLines } from '../../utils/codeHighlighter';

const TOKEN_CLASSES = {
  comment: 'text-zinc-500 italic',
  string: 'text-emerald-300',
  keyword: 'text-violet-300 font-medium',
  literal: 'text-amber-300',
  builtin: 'text-sky-300',
  function: 'text-cyan-300',
  type: 'text-yellow-200',
  tag: 'text-rose-300',
  number: 'text-orange-300',
  punctuation: 'text-zinc-400',
  plain: 'text-zinc-100',
};

export function CodeBlock({ code, copyId = 'topic-code' }) {
  const { isCopied, copy } = useCopyToClipboard();

  const language = useMemo(() => detectCodeLanguage(code), [code]);
  const lines = useMemo(() => tokenizeCodeLines(code), [code]);

  if (!code || !code.trim()) {
    return null;
  }

  const copied = isCopied(copyId);

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d1117] shadow-sm">
      <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-900/90 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
          <Terminal className="h-3.5 w-3.5 text-indigo-400" />
          <span className="font-mono">{language}</span>
        </div>

        <button
          type="button"
          onClick={() => copy(code, copyId)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            copied
              ? 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
              : 'border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-700/80'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      <div className="code-scroll overflow-x-auto p-4">
        <pre className="font-mono text-[13px] leading-6 sm:text-sm">
          <code>
            {lines.map((lineTokens, lineIdx) => (
              <div key={lineIdx} className="table-row">
                <span
                  aria-hidden="true"
                  className="table-cell select-none pr-4 text-right text-xs text-zinc-600"
                >
                  {lineIdx + 1}
                </span>
                <span className="table-cell whitespace-pre">
                  {lineTokens.length === 0 ? (
                    '\u00A0'
                  ) : (
                    lineTokens.map((token, tokenIdx) => (
                      <span
                        key={tokenIdx}
                        className={TOKEN_CLASSES[token.type] || TOKEN_CLASSES.plain}
                      >
                        {token.value}
                      </span>
                    ))
                  )}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
