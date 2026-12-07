import { access, readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve('dist');
const routes = JSON.parse(await readFile('.site/routes.json', 'utf8'));
const routeSet = new Set(routes);
const titles = new Set();
const files = new Set();
const errors = [];
const read = (path) => readFile(join(root, path), 'utf8');
for (const route of routes) {
  const path = route.endsWith('/') ? `${route}index.html` : route;
  const html = await read(path);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  if (!title || titles.has(title)) errors.push(`Missing or duplicate page title at ${route}`);
  titles.add(title);
  if ((html.match(/<h1\b/g) || []).length !== 1) errors.push(`Expected one h1 at ${route}`);
  for (const [, value] of html.matchAll(/\b(?:href|src|poster|data-video|data-ambient|data-poster|data-menu-preview)="([^"]+)"/g)) {
    if (!value.startsWith('/') || value.startsWith('//')) continue;
    const path = value.split(/[?#]/, 1)[0];
    if (path.endsWith('/') && !routeSet.has(path)) errors.push(`Missing route ${path} linked from ${route}`);
    if (!path.endsWith('/')) files.add(path);
  }
  for (const [, csv] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const source of csv.split(',')) files.add(source.trim().split(/\s+/, 1)[0]);
  }
}
for (const path of [...files, '/robots.txt', '/sitemap.xml']) {
  try { await access(join(root, path)); } catch { errors.push(`Missing asset ${path}`); }
}
if (errors.length) throw Error([...new Set(errors)].join('\n'));
const pageBytes = (await stat(join(root, 'index.html'))).size;
const bundled = (await readdir(join(root, 'assets'))).filter((entry) => /\.(css|js)$/.test(entry));
const scriptBytes = (await Promise.all(bundled.map((entry) => stat(join(root, 'assets', entry))))).reduce((total, item) => total + item.size, 0);
console.log(`Verified ${routes.length} pages, ${files.size} local asset paths, metadata and static links.`);
console.log(`Homepage HTML and shared CSS/JS: ${Math.round((pageBytes + scriptBytes) / 1024)} KiB uncompressed.`);
