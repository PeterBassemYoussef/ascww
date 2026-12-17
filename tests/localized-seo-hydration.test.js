import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import ssrHandler from '../api/ssr.js';

const renderSsr = async (routeBase) => {
  let html = '';
  let statusCode = 0;
  const response = {
    setHeader() {},
    status(code) {
      statusCode = code;
      return this;
    },
    send(body) {
      html = body;
      return this;
    },
  };

  await ssrHandler({ query: { type: 'home', routeBase }, headers: {} }, response);
  assert.equal(statusCode, 200, routeBase);
  return html;
};

const getHeadState = (document) => ({
  canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map((link) => link.href),
  alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')]
    .map((link) => [link.hreflang, link.href]),
});

const exposeDomGlobals = (window) => {
  const values = {
    window,
    document: window.document,
    navigator: window.navigator,
    HTMLElement: window.HTMLElement,
    Element: window.Element,
    Node: window.Node,
    Event: window.Event,
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
    IS_REACT_ACT_ENVIRONMENT: true,
    __localizedSeoTestPath: window.location.pathname,
  };
  const previous = new Map(Object.keys(values).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));

  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }

  return () => {
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  };
};

test('React Helmet reconciles SSR head tags without duplicates for Arabic and English routes', async () => {
  const vite = await createServer({
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [{
      name: 'localized-seo-test-router',
      enforce: 'pre',
      transform(code, id) {
        if (!id.replaceAll('\\', '/').endsWith('/src/components/PageTitle.tsx')) return null;
        return code.replace(
          "import { useLocation } from 'react-router-dom';",
          'const useLocation = () => ({ pathname: globalThis.__localizedSeoTestPath });',
        );
      },
    }],
    server: { middlewareMode: true },
  });

  try {
    const cases = [
      { path: '/', language: 'ar', canonical: 'https://ascww.org/', ar: 'https://ascww.org/', en: 'https://ascww.org/en/' },
      { path: '/en/', language: 'en', canonical: 'https://ascww.org/en/', ar: 'https://ascww.org/', en: 'https://ascww.org/en/' },
      { path: '/tenders', language: 'ar', canonical: 'https://ascww.org/tenders', ar: 'https://ascww.org/tenders', en: 'https://ascww.org/en/tenders' },
      { path: '/en/tenders', language: 'en', canonical: 'https://ascww.org/en/tenders', ar: 'https://ascww.org/tenders', en: 'https://ascww.org/en/tenders' },
    ];

    for (const route of cases) {
      const html = await renderSsr(route.path);
      const dom = new JSDOM(html, { url: `https://ascww.org${route.path}`, pretendToBeVisual: true });
      const initialState = getHeadState(dom.window.document);
      const restoreGlobals = exposeDomGlobals(dom.window);
      let root;
      let React;

      try {
        React = await import('react');
        const { createRoot } = await import('react-dom/client');
        const { HelmetProvider } = await import('react-helmet-async');
        const { SiteLanguageContext } = await vite.ssrLoadModule('/src/context/SiteLanguageContext.tsx');
        const { default: PageTitle } = await vite.ssrLoadModule('/src/components/PageTitle.tsx');

        globalThis.__localizedSeoTestPath = route.path;
        root = createRoot(dom.window.document.getElementById('root'));
        await React.act(async () => {
          root.render(
            React.createElement(
              HelmetProvider,
              null,
              React.createElement(
                SiteLanguageContext.Provider,
                { value: { language: route.language, setLanguage() {} } },
                React.createElement(PageTitle),
              ),
            ),
          );
          await new Promise((resolve) => dom.window.requestAnimationFrame(
            () => dom.window.requestAnimationFrame(resolve),
          ));
        });

        const hydratedState = getHeadState(dom.window.document);
        const expectedAlternates = [
          ['ar', route.ar],
          ['en', route.en],
          ['x-default', route.ar],
        ];

        assert.deepEqual(initialState.canonicals, [route.canonical], `${route.path} initial canonical`);
        assert.deepEqual(initialState.alternates, expectedAlternates, `${route.path} initial hreflang`);
        assert.deepEqual(hydratedState.canonicals, initialState.canonicals, `${route.path} hydrated canonical`);
        assert.deepEqual(hydratedState.alternates, initialState.alternates, `${route.path} hydrated hreflang`);
        for (const language of ['ar', 'en', 'x-default']) {
          assert.equal(
            dom.window.document.querySelectorAll(`link[rel="alternate"][hreflang="${language}"]`).length,
            1,
            `${route.path} has one ${language} alternate after React render`,
          );
        }
      } finally {
        if (root) await React.act(async () => root.unmount());
        restoreGlobals();
        dom.window.close();
      }
    }
  } finally {
    await vite.close();
  }
});
