// Writes the models into the pages, between <!-- model:NAME --> and <!-- /model:NAME -->, and the
// computed rules into assets/models.css. `--check` fails if a page is out of date.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { MODELS, castlingCss, threadSvg } from './models.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'quire/index.html', 'castling/index.html', 'valclips/index.html', 'demimedia/index.html', 'curbcheck-to/index.html'];
const check = process.argv.includes('--check'); let stale = 0, placed = 0;
const put = (file, next) => { const f = path.join(root, file), cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : null; if (cur === next) return; if (check) { console.error(`out of date: ${file}`); stale++; } else { fs.writeFileSync(f, next); console.log(`wrote ${file}`); } };
for (const page of pages) {
  let html = fs.readFileSync(path.join(root, page), 'utf8').replace(/\r\n/g, '\n');
  for (const [name, make] of Object.entries(MODELS)) {
    const re = new RegExp(`( *)<!-- model:${name} -->[\\s\\S]*?<!-- /model:${name} -->`);
    html = html.replace(re, (_, pad) => { placed++; return `${pad}<!-- model:${name} -->\n${make().replace(/^/gm, pad)}\n${pad}<!-- /model:${name} -->`; });
  }
  put(page, html);
}
const cssFile = 'assets/models.css';
const css = fs.readFileSync(path.join(root, cssFile), 'utf8').replace(/\r\n/g, '\n').replace(/\/\* computed \*\/[\s\S]*?\/\* end computed \*\//, `/* computed */\n${castlingCss()}\n/* end computed */`);
put(cssFile, css); put('assets/models/thread.svg', threadSvg());
if (stale) process.exit(1); console.log(`${placed} models in place`);
