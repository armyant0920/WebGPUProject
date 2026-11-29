// 把 scenes/*/index.src.html 壓縮成 scenes/*/index.html，並回報大小。
// 用法：node tools/build.mjs [場景名稱...]
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { minify } from 'terser';

const wgsl = s => s
  .replace(/\/\/[^\n]*/g, '')
  .replace(/\s+/g, ' ')
  .replace(/ ?([{}()\[\];,=<>+\-*\/:&|!?.%^]) ?/g, '$1')
  .trim();

const names = process.argv.slice(2);
const scenes = names.length ? names : readdirSync('scenes').filter(n => existsSync(`scenes/${n}/index.src.html`));

for (const name of scenes) {
  const src = readFileSync(`scenes/${name}/index.src.html`, 'utf8');
  let html = src.replace(/>\s+</g, '><');
  const m = src.match(/<script>([\s\S]*?)<\/script>/);
  html = html.replace(/<script>[\s\S]*?<\/script>/, '<script></script>');
  if (m) {
    let js = m[1].replace(/\/\*wgsl\*\/`([^`]*)`/g, (_, s) => '`' + wgsl(s) + '`');
    const out = await minify(js, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
    html = html.replace('<script></script>', () => '<script>' + out.code + '</script>');
  }
  html = html
    .replace(/<style>([\s\S]*?)<\/style>/, (_, css) => '<style>' + css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{}:;,>]) ?/g, '$1').replace(/;}/g, '}').trim() + '</style>')
  ;
  writeFileSync(`scenes/${name}/index.html`, html);
  const raw = Buffer.byteLength(html), gz = gzipSync(html, { level: 9 }).length;
  console.log(`${name}: ${raw} bytes, gzip -9 ${gz} bytes (src ${Buffer.byteLength(src)} bytes)`);
}
