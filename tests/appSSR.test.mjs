import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { ROOT_DIR } from '../scripts/utils/fsHelpers.mjs';

let vite;
let StaticRouter;

async function resolveStaticRouter() {
  const rrd = await import('react-router-dom');
  const direct = rrd.StaticRouter || rrd.default?.StaticRouter;
  if (typeof direct === 'function') {
    return direct;
  }
  const rrdServer = await import('react-router-dom/server.mjs');
  return rrdServer.StaticRouter;
}

before(async () => {
  StaticRouter = await resolveStaticRouter();
  vite = await createServer({
    root: ROOT_DIR,
    mode: 'production',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
    logLevel: 'silent',
  });
});

after(async () => {
  if (vite) {
    await vite.close();
  }
});

describe('React UI & App SSR smoke tests', () => {
  it('renders App safely across all routes without runtime errors', async () => {
    const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
    const routes = [
      '/',
      '/learn',
      '/topic/react-p1-t1-react-architecture',
      '/revision',
      '/my-learning',
      '/nonexistent-route',
    ];

    for (const route of routes) {
      const html = renderToStaticMarkup(
        React.createElement(
          StaticRouter,
          { location: route },
          React.createElement(App)
        )
      );
      assert.ok(html.includes('Dev Learning Hub'), `Route ${route} missing brand header`);
      if (route === '/nonexistent-route') {
        assert.ok(html.includes('Page not found'), `Route ${route} missing 404 view`);
      } else {
        assert.ok(html.includes('role="status"'), `Route ${route} missing initial loading status`);
      }
    }
  });

  it('RichText converts http/https links safely and ignores javascript: URLs', async () => {
    const { RichText } = await vite.ssrLoadModule('/src/components/common/RichText.jsx');
    const html = renderToStaticMarkup(
      React.createElement(RichText, {
        text: 'Docs: [React](https://react.dev) and https://nodejs.org/en. Ignore javascript:alert(1)',
      })
    );

    assert.ok(html.includes('href="https://react.dev"'));
    assert.ok(html.includes('href="https://nodejs.org/en"'));
    assert.ok(html.includes('rel="noopener noreferrer"'));
    assert.ok(!html.includes('href="javascript:'));
  });

  it('ProgressBar clamps percentages between 0 and 100 and avoids NaN', async () => {
    const { ProgressBar } = await vite.ssrLoadModule('/src/components/common/ProgressBar.jsx');

    const overHtml = renderToStaticMarkup(
      React.createElement(ProgressBar, { value: 150, max: 100, label: 'Test progress' })
    );
    assert.ok(overHtml.includes('aria-valuenow="100"'));
    assert.ok(overHtml.includes('width:100%'));

    const zeroMaxHtml = renderToStaticMarkup(
      React.createElement(ProgressBar, { value: 5, max: 0 })
    );
    assert.ok(zeroMaxHtml.includes('aria-valuenow="100"'));

    const underHtml = renderToStaticMarkup(
      React.createElement(ProgressBar, { value: -5, max: 10 })
    );
    assert.ok(underHtml.includes('aria-valuenow="0"'));
  });

  it('CodeBlock renders syntax tokens safely and escapes HTML', async () => {
    const { CodeBlock } = await vite.ssrLoadModule('/src/components/topic/CodeBlock.jsx');
    const jsHtml = renderToStaticMarkup(
      React.createElement(CodeBlock, {
        code: 'const sum = (a, b) => a + b;',
      })
    );
    assert.ok(jsHtml.includes('JavaScript'));
    assert.ok(jsHtml.includes('Copy code'));

    const xssHtml = renderToStaticMarkup(
      React.createElement(CodeBlock, {
        code: 'const x = "<script>alert(1)</script>";',
      })
    );
    assert.ok(!xssHtml.includes('<script>alert(1)</script>'));
    assert.ok(xssHtml.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  });

  it('renders Badge, EmptyState, LoadingState, NotFoundPage, and ErrorBoundary error state derivation', async () => {
    const { TechBadge, DifficultyBadge } = await vite.ssrLoadModule('/src/components/common/Badge.jsx');
    const { EmptyState } = await vite.ssrLoadModule('/src/components/common/EmptyState.jsx');
    const { LoadingState } = await vite.ssrLoadModule('/src/components/common/LoadingState.jsx');
    const { NotFoundPage } = await vite.ssrLoadModule('/src/pages/NotFoundPage.jsx');
    const { ErrorBoundary } = await vite.ssrLoadModule('/src/components/layout/ErrorBoundary.jsx');

    // Ensure all page modules parse and resolve cleanly in SSR transform
    for (const pagePath of [
      '/src/pages/DashboardPage.jsx',
      '/src/pages/LearningPage.jsx',
      '/src/pages/TopicDetailPage.jsx',
      '/src/pages/QuickRevisionPage.jsx',
      '/src/pages/MyLearningPage.jsx',
    ]) {
      const mod = await vite.ssrLoadModule(pagePath);
      assert.ok(mod && Object.keys(mod).length > 0, `Expected exports from ${pagePath}`);
    }

    const emptyHtml = renderToStaticMarkup(
      React.createElement(EmptyState, {
        title: 'Nothing here',
        description: 'Empty description',
      })
    );
    assert.ok(emptyHtml.includes('Nothing here'));

    const loadingHtml = renderToStaticMarkup(
      React.createElement(LoadingState, { message: 'Loading test...' })
    );
    assert.ok(loadingHtml.includes('Loading test...'));

    const badgeHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(TechBadge, { technology: 'React', sourceId: 'react' }),
        React.createElement(DifficultyBadge, { difficulty: 'Intermediate' })
      )
    );
    assert.ok(badgeHtml.includes('React'));
    assert.ok(badgeHtml.includes('Intermediate'));

    const notFoundHtml = renderToStaticMarkup(
      React.createElement(
        StaticRouter,
        { location: '/404' },
        React.createElement(NotFoundPage)
      )
    );
    assert.ok(notFoundHtml.includes('Page not found'));
    assert.ok(notFoundHtml.includes('href="/learn"'));

    const derived = ErrorBoundary.getDerivedStateFromError(new Error('Boom'));
    assert.deepEqual(derived, { hasError: true, message: 'Boom' });
  });
});
