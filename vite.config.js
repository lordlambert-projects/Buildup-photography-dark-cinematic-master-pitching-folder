import { defineConfig } from 'vite';
import { readFileSync, copyFileSync, existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve('.site');
const routes = JSON.parse(readFileSync(resolve(root, 'routes.json'), 'utf8'));
const inputs = routes.map((route) => {
  const file = route === '/404.html' ? '404.html' : `${route.slice(1)}index.html`;
  return resolve(root, file);
});

function serveStaticRoutes(readNotFoundPage) {
  return async (req, res, next) => {
    if (!req.url || !['GET', 'HEAD'].includes(req.method)) return next();
    const { pathname, search } = new URL(req.url, 'http://localhost');
    if (!pathname.endsWith('/') && routes.includes(`${pathname}/`)) {
      res.writeHead(308, { Location: `${pathname}/${search}` });
      return res.end();
    }
    if (routes.includes(pathname) || pathname.split('/').pop()?.includes('.') || pathname.startsWith('/@') || pathname.startsWith('/assets/')) return next();
    if (!req.headers.accept?.includes('text/html')) return next();
    try {
      const html = await readNotFoundPage();
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : html);
    } catch (error) {
      return next(error);
    }
  };
}

export default defineConfig({
  root,
  publicDir: resolve('public'),
  appType: 'mpa',
  resolve: { alias: { '/styles': resolve('src/styles'), '/scripts': resolve('src/scripts') } },
  server: { fs: { allow: [resolve('.')] } },
  plugins: [{
    name: 'generated-routes',
    configureServer(server) {
      server.middlewares.use(serveStaticRoutes(async () => {
        const html = await readFile(resolve(root, '404.html'), 'utf8');
        return server.transformIndexHtml('/404.html', html);
      }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveStaticRoutes(() => readFile(resolve('dist', '404.html'), 'utf8')));
    },
    closeBundle() {
      if (existsSync(resolve('dist'))) for (const file of ['robots.txt', 'sitemap.xml']) copyFileSync(resolve(root, file), resolve('dist', file));
    },
  }],
  build: { outDir: resolve('dist'), emptyOutDir: true, rollupOptions: { input: inputs }, chunkSizeWarningLimit: 350 },
});
