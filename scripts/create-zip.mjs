import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { unzipSync, zipSync } from 'fflate';

const projectName = 'buildup-photography-dark-cinematic';
const metadata = JSON.parse(await readFile('package.json', 'utf8'));
const releaseVersion = metadata.version.replace(/\.0$/, '');
const archiveName = `BuildUp-Photography-Dark-Cinematic-v${releaseVersion}`;
const output = resolve(process.argv[2] || 'release');
const kind = process.argv[3] || 'all';
if (!['source', 'production', 'all'].includes(kind)) throw Error('Choose source, production or all.');
const sourceEntries = [
  'public', 'src', 'scripts', 'vite.config.js', 'package.json', 'package-lock.json', 'vercel.json',
  '.gitignore', 'README.md', 'CUSTOMIZATION.md', 'ASSET-LICENSES.md', 'QA-REPORT.md',
];
const requiredSourceFiles = [
  'package.json', 'package-lock.json', 'vite.config.js', 'vercel.json', 'scripts/generate-pages.mjs',
  'src/templates/components.js', 'src/templates/editorial.js', 'src/templates/layout.html',
  'src/templates/pages.js', 'src/templates/studio.js', 'src/config/content.config.js',
  'src/config/glossary.config.js', 'src/scripts/main.js', 'src/styles/main.css',
];
const exclude = /^(?:\.DS_Store|Thumbs\.db|desktop\.ini|\.env(?:\..*)?|node_modules|\.git|\.site|\.cache)$/i;

async function collect(path, zipPath, archive) {
  const entry = await readdir(path, { withFileTypes: true }).catch((error) => {
    if (error.code !== 'ENOTDIR') throw error;
    return null;
  });
  if (!entry) {
    const bytes = await readFile(path);
    const compressed = /\.(?:mp4|webm|jpg|webp|woff2)$/i.test(zipPath);
    archive[zipPath] = [new Uint8Array(bytes), { level: compressed ? 0 : 6 }];
    return;
  }
  for (const item of entry.sort((a, b) => a.name.localeCompare(b.name))) {
    if (exclude.test(item.name) || item.isSymbolicLink()) continue;
    await collect(join(path, item.name), zipPath ? `${zipPath}/${item.name}` : item.name, archive);
  }
}
async function save(kind, sourceRoot, entries, prefix = '') {
  const archive = {};
  for (const entry of entries) await collect(join(sourceRoot, entry), prefix + entry, archive);
  const bytes = zipSync(archive);
  if (kind === 'Source') {
    const required = new Set(requiredSourceFiles.map((path) => prefix + path));
    const contents = unzipSync(bytes, { filter: ({ name }) => required.has(name) });
    const missing = requiredSourceFiles.filter((path) => !contents[prefix + path]?.length);
    if (missing.length) throw Error(`Incomplete source ZIP. Restore these files before packaging:\n${missing.join('\n')}`);
  }
  const target = join(output, `${archiveName}-${kind}.zip`);
  await writeFile(target, bytes);
  console.log(`Created ${kind.toLowerCase()} ZIP (${Object.keys(archive).length} files) at ${target}`);
}
await mkdir(output, { recursive: true });
if (kind !== 'production') await save('Source', '.', sourceEntries, `${projectName}-v${releaseVersion}/`);
if (kind !== 'source') await save('Production', 'dist', (await readdir('dist')).filter((entry) => entry !== 'downloads'));
