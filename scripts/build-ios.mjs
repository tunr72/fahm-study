// Turns the web build (dist/client) into the Capacitor web folder (dist/ios).
// Usage: node scripts/build-ios.mjs [--release]
// FAHM_API_BASE and FAHM_SUPPORT_EMAIL override native/app.config.json.
import { cp, mkdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const at = (...parts) => path.join(root, ...parts);
const release = process.argv.includes('--release');
const fail = message => { console.error('build-ios: ' + message); process.exit(1); };

const config = JSON.parse(await readFile(at('native/app.config.json'), 'utf8'));
let apiBase = (process.env.FAHM_API_BASE || config.apiBase || '').trim();
const supportEmail = (process.env.FAHM_SUPPORT_EMAIL || config.supportEmail || '').trim();
if (apiBase) {
  let url;
  try { url = new URL(apiBase); } catch { fail('apiBase is not a valid URL.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/')
    fail('apiBase must be a bare HTTPS origin such as https://example.com');
  apiBase = url.origin;
}
if (supportEmail && !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(supportEmail)) fail('supportEmail is not valid.');
const missing = [!apiBase && 'apiBase', !supportEmail && 'supportEmail'].filter(Boolean);
if (missing.length) {
  if (release) fail('a release build needs ' + missing.join(' and ') + ' (native/app.config.json).');
  console.warn('build-ios: WARNING, missing ' + missing.join(', ') + '. Fine for testing, not for submission.');
}

try { await access(at('dist/client/index.html')); } catch { fail('dist/client is missing; run `npm run build` first.'); }
const out = at('dist/ios');
await rm(out, { recursive: true, force: true });
await cp(at('dist/client'), out, { recursive: true });
await rm(path.join(out, '.assetsignore'), { force: true });

const native = path.join(out, 'native');
await mkdir(path.join(native, 'fonts'), { recursive: true });
await cp(at('native/native-bridge.js'), path.join(native, 'native-bridge.js'));
await cp(at('native/ios.css'), path.join(native, 'ios.css'));
await writeFile(path.join(native, 'config.js'), `window.FAHM_NATIVE=${JSON.stringify({ apiBase, supportEmail })};\n`);
const privacy = await readFile(at('native/privacy.html'), 'utf8');
await writeFile(path.join(native, 'privacy.html'), privacy.replaceAll('{{SUPPORT_EMAIL}}', supportEmail || '[support email]'));

// Bundle the interface font so the app does not depend on Google Fonts.
const font = at('node_modules/@fontsource/ibm-plex-sans-arabic');
let fontCss = '';
for (const weight of [400, 500, 600, 700]) {
  for (const subset of ['arabic', 'latin']) {
    const css = await readFile(path.join(font, `${subset}-${weight}.css`), 'utf8');
    for (const [, file] of css.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g))
      await cp(path.join(font, 'files', file), path.join(native, 'fonts', file));
    fontCss += css.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, '').replaceAll('./files/', './');
  }
}
await cp(path.join(font, 'LICENSE'), path.join(native, 'fonts', 'LICENSE'));
await writeFile(path.join(native, 'fonts', 'fonts.css'), fontCss);

async function patch(file, search, replacement) {
  const target = path.join(out, file);
  const text = await readFile(target, 'utf8');
  if (!search.test(text)) fail(`expected text not found in ${file}; update scripts/build-ios.mjs.`);
  await writeFile(target, text.replace(search, () => replacement));
}
await patch('styles.css', /@import url\('https:\/\/fonts\.googleapis\.com[^']*'\);/, "@import url('./native/fonts/fonts.css');");
await patch('index.html', /width=device-width,initial-scale=1/, 'width=device-width,initial-scale=1,viewport-fit=cover');
await patch('index.html', /<script defer src="vendor\/katex\/katex\.min\.js">/,
  '<script src="native/config.js"></script><script src="native/native-bridge.js"></script>\n  <script defer src="vendor/katex/katex.min.js">');
await patch('index.html', /<\/head>/, '<link rel="stylesheet" href="native/ios.css">\n</head>');
console.log(`build-ios: dist/ios ready (API: ${apiBase || 'none'}).`);
