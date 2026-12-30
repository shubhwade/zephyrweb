import { after } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// Loads .jsx files through the site's own Vite config, so components are
// tested as they are shipped and no second build setup is needed.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
  logLevel: 'error',
});
after(() => server.close());

export const load = (path) => server.ssrLoadModule(path);
export const render = (component, props) => renderToStaticMarkup(createElement(component, props));

/** Every link target in some rendered HTML, with entities decoded. */
export const hrefs = (html) =>
  [...html.matchAll(/href="([^"]*)"/g)].map((match) => match[1].replaceAll('&amp;', '&'));
