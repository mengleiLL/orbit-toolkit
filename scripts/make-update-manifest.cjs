/* 生成应用内更新清单 update.json。
 * 用法：node scripts/make-update-manifest.cjs <Setup.exe 路径> [tag] [repo]
 * tag 默认 v<package.version>，repo 默认 mengleiLL/orbit-toolkit（也可用 GITHUB_REPOSITORY 覆盖）。
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pkg = require('../package.json');

const setup = process.argv[2];
if (!setup || !fs.existsSync(setup)) { console.error('找不到安装包：' + setup); process.exit(1); }
const tag = process.argv[3] || `v${pkg.version}`;
const repo = process.argv[4] || process.env.GITHUB_REPOSITORY || 'mengleiLL/orbit-toolkit';
const asset = path.basename(setup);
const buf = fs.readFileSync(setup);
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
let notes = '';
try { notes = fs.readFileSync(path.join(__dirname, '..', 'RELEASE_NOTES.md'), 'utf8').trim(); } catch (_) {}
if (!notes) notes = `Orbit 工具箱 ${pkg.version} 正式版。`;
const manifest = {
  version: pkg.version,
  url: `https://github.com/${repo}/releases/download/${tag}/${encodeURIComponent(asset)}`,
  notes,
  sha256,
  size: buf.length,
  date: new Date().toISOString().slice(0, 10),
};
const out = path.join(__dirname, '..', 'update.json');
fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log('update.json:', JSON.stringify(manifest, null, 2));
