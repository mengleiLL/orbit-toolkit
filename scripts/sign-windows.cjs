/* Orbit Toolkit — 可选 Authenticode 代码签名。
 * 用法：设置环境变量 ORBIT_SIGN_PFX（.pfx 证书路径）和 ORBIT_SIGN_PASSWORD（证书密码），然后：
 *   node scripts/sign-windows.cjs <exe 路径> [...更多文件]
 * 没有配置证书时会打印提示并以 0 退出（构建继续，产物保持未签名）。
 * 证书需要从受信任的证书颁发机构（CA）购买或申请（如 DigiCert、Sectigo、Certum、Azure Trusted Signing 等）。
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const files = process.argv.slice(2).filter(Boolean).map((f) => path.resolve(f));
if (!files.length) { console.error('用法：node scripts/sign-windows.cjs <file> [...]'); process.exit(1); }
const pfx = process.env.ORBIT_SIGN_PFX || '';
const password = process.env.ORBIT_SIGN_PASSWORD || '';
if (!pfx || !password) { console.log('[sign] 未配置 ORBIT_SIGN_PFX / ORBIT_SIGN_PASSWORD，跳过代码签名（产物保持未签名）。'); process.exit(0); }
if (process.platform !== 'win32') { console.log('[sign] 仅支持在 Windows 上使用 PFX 签名，跳过。'); process.exit(0); }
if (!fs.existsSync(pfx)) { console.error(`[sign] 找不到证书文件：${pfx}`); process.exit(1); }
for (const f of files) if (!fs.existsSync(f)) { console.error(`[sign] 找不到待签名文件：${f}`); process.exit(1); }

const ps = `
$ErrorActionPreference = 'Stop'
$pwd = ConvertTo-SecureString $env:ORBIT_SIGN_PASSWORD -AsPlainText -Force
$cert = Import-PfxCertificate -FilePath $env:ORBIT_SIGN_PFX -CertStoreLocation 'Cert:\\CurrentUser\\My' -Password $pwd
try {
  foreach ($f in @($env:ORBIT_SIGN_FILES -split "\\n")) {
    if (-not $f) { continue }
    $sig = Set-AuthenticodeSignature -FilePath $f -Certificate $cert -HashAlgorithm SHA256 -TimestampServer 'http://timestamp.digicert.com'
    if ($sig.Status -ne 'Valid') { throw "签名失败：$f → $($sig.Status) $($sig.StatusMessage)" }
    Write-Output "已签名：$f"
  }
} finally {
  try { Remove-Item -LiteralPath ("Cert:\\CurrentUser\\My\\" + $cert.Thumbprint) -Force -ErrorAction SilentlyContinue } catch {}
}
`;
const r = spawnSync('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps], {
  stdio: 'inherit',
  env: { ...process.env, ORBIT_SIGN_PFX: path.resolve(pfx), ORBIT_SIGN_PASSWORD: password, ORBIT_SIGN_FILES: files.join('\n') },
});
process.exit(r.status == null ? 1 : r.status);
