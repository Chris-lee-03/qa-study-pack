/* 检查 sw.js 的预缓存列表：不能包含 ./index.html（Pages 会 308 跳转它）
 * node tools/check_sw.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'web', 'sw.js');
const src = fs.readFileSync(file, 'utf8');
const noComment = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const m = noComment.match(/const FILES = \[([\s\S]*?)\];/);
if (!m) {
  console.error('FAIL  找不到 FILES 数组');
  process.exit(1);
}
const files = m[1].split(',').map((s) => s.trim()).filter((s) => s.startsWith("'"));
const bad = files.filter((f) => f.includes('index.html'));
const cacheVer = (noComment.match(/const CACHE = '([^']+)'/) || [])[1];

console.log('预缓存条目：' + files.length + ' 个');
console.log(files.join('  '));
console.log('缓存版本：' + cacheVer);
const ok1 = bad.length === 0;
console.log((ok1 ? '  ok  ' : 'FAIL  ') + '预缓存里没有 ./index.html（Pages 会 308 跳它）');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'web', 'manifest.webmanifest'), 'utf8'));
const ok2 = manifest.start_url === './';
console.log((ok2 ? '  ok  ' : 'FAIL  ') + 'start_url 是根路径（现在是 ' + manifest.start_url + '）');
const ok3 = files.length >= 13;
console.log((ok3 ? '  ok  ' : 'FAIL  ') + '预缓存条目 >= 13（' + files.length + '）');
process.exit(ok1 && ok2 && ok3 ? 0 : 1);
