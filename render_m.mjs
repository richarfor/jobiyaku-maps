import * as esbuild from 'esbuild';
import fs from 'fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
fs.mkdirSync('tools/svg_m', { recursive: true });
const kit = fs.readFileSync('widgets_m/_kit.jsx', 'utf8');
const only = process.argv.slice(2);
const files = fs.readdirSync('widgets_m').filter(f => /^[wdx]\d+\.jsx$/.test(f) && (!only.length || only.includes(f.slice(0, 3)))).sort();
for (const f of files) {
  const extra = fs.readdirSync('widgets_m').filter(n => /^_(?!kit).*\.jsx$/.test(n)).map(n => fs.readFileSync('widgets_m/' + n, 'utf8')).join('\n');
  const src = kit + '\n' + extra + '\n' + fs.readFileSync('widgets_m/' + f, 'utf8');
  const r = await esbuild.transform(src, { loader: 'jsx', jsx: 'transform', format: 'cjs' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'React', r.code)(mod, mod.exports, React);
  const svg = renderToStaticMarkup(React.createElement(mod.exports.default));
  fs.writeFileSync(f.startsWith('d') ? 'tools/svg/w' + f.slice(1).replace('.jsx', '.svg') : 'tools/svg_m/' + f.replace('.jsx', '.svg'), svg);
}
console.log('rendered', files.length);
