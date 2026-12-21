import * as esbuild from 'esbuild';
import fs from 'fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
fs.mkdirSync('svg', { recursive: true });
const files = fs.readdirSync('widgets').filter(f => f.endsWith('.jsx')).sort();
const out = {};
for (const f of files) {
  const src = fs.readFileSync('widgets/' + f, 'utf8');
  const r = await esbuild.transform(src, { loader: 'jsx', jsx: 'transform', format: 'cjs' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'React', r.code)(mod, mod.exports, React);
  const C = mod.exports.default;
  let svg = renderToStaticMarkup(React.createElement(C));
  svg = svg.replace(/ data-claude-[a-z-]+="[^"]*"/g, '');
  const label = (svg.match(/aria-label="([^"]*)"/) || [])[1];
  fs.writeFileSync('svg/' + f.replace('.jsx', '.svg'), svg);
  out[f.replace('.jsx', '')] = label;
}
fs.writeFileSync('svg/labels.json', JSON.stringify(out, null, 1));
console.log(Object.keys(out).length);
