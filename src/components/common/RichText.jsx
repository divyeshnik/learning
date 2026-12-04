import { Fragment } from 'react';

const LINK_PATTERN = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|https?:\/\/[^\s)<>]+)/g;

function splitTrailingPunctuation(url) {
  const match = url.match(/^(.*?)([.,;:!?]+)$/);
  if (!match) return { cleanUrl: url, trailing: '' };
  return { cleanUrl: match[1], trailing: match[2] };
}

/**
 * Safely renders plain text with clickable inline markdown links or bare HTTPS URLs.
 */
export function RichText({ text, className = '' }) {
  if (!text || typeof text !== 'string') return null;

  const nodes = [];
  let lastIndex = 0;
  let match;

  LINK_PATTERN.lastIndex = 0;
  while ((match = LINK_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      nodes.push(
        <a
          key={`${match.index}-md`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-500 dark:text-indigo-400 dark:decoration-indigo-700 dark:hover:text-indigo-300"
        >
          {match[2]}
        </a>
      );
    } else {
      const { cleanUrl, trailing } = splitTrailingPunctuation(match[0]);
      nodes.push(
        <Fragment key={`${match.index}-url`}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-500 dark:text-indigo-400 dark:decoration-indigo-700 dark:hover:text-indigo-300"
          >
            {cleanUrl}
          </a>
          {trailing}
        </Fragment>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <span className={className}>{nodes}</span>;
}
