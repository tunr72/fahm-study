import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist/client');
const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else {
      const rel = path.relative(root, full).split(path.sep).join('/');
      if (rel !== 'offline-precache.json' && !rel.endsWith('.map') && rel !== '.assetsignore') files.push('./' + rel);
    }
  }
}
await walk(root);
await writeFile(path.join(root, 'offline-precache.json'), JSON.stringify(files));
console.log(`Offline precache manifest: ${files.length} local files.`);
