# Orbit 工具箱 · Orbit Toolkit

面向 Windows 10 / 11（x64）的现代风系统维护与磁盘管理工具集，基于 Electron + React + TypeScript。当前版本 **1.2.0**，共 **31 个功能页**。

## 下载（1.2.0）

- 安装包（约 110 MB，支持 `/S` 静默覆盖升级）：https://aka.doubaocdn.com/s/JhQQQD2nRu
- 便携版 zip（约 110 MB）：https://aka.doubaocdn.com/s/1uG5HQEbHA
- 完整源码快照（zip，约 577 KB）：https://aka.doubaocdn.com/s/R2osYK0nXb
- 发布说明：[RELEASE_NOTES.md](RELEASE_NOTES.md)
- 应用内更新清单：[update.json](update.json)

> 安装包 SHA-256（1.2.0）：`62eb028a5af13e09456ee8b9f5bac09469361efdeae1fabb24cc3eda89cd11a4`

## 1.2.0 主要更新

- 修复「以管理员身份重新启动」闪退（UAC 前释放单实例锁，取消/超时自动恢复）。
- 修复硬件监控页 PowerShell 语法与 GPU 计数器读取慢问题。
- 新增 3 个页面：硬件监控、内存加速、系统优化中心（共 31 页）。
- 驱动管理新增：显卡官方驱动入口（NVIDIA/AMD/Intel）、驱动备份与回滚、安装前创建还原点。
- 启动项新增「开机影响」评分（高/中/低 + 0–100 分 + 原因 + 建议）。
- 自动更新默认读取本仓库 `update.json`；支持应用内下载、SHA-256 校验与静默升级。

## 发布与签名

- 版本发布流水线见 [.github/workflows/release.yml](.github/workflows/release.yml)：推送 `v*` 标签或手动触发，自动构建 Windows 安装包并创建 GitHub Release、回写 `update.json`。
- 代码签名脚本：[scripts/sign-windows.cjs](scripts/sign-windows.cjs)。需要自备**受信任 CA 颁发的代码签名证书**（PFX），并配置到 GitHub Secrets：
  - `WINDOWS_CERT_PFX_BASE64`：PFX 文件的 Base64
  - `WINDOWS_CERT_PASSWORD`：PFX 密码
- 未配置证书时流水线继续构建未签名产物，Windows SmartScreen 仍可能提示。GitHub 账号本身不提供代码签名能力。

## 源码

完整源码（`src/`、`electron/`、`scripts/`、`installer/`、文档等）以快照压缩包形式提供；解压后执行 `npm install`、`npm run build:renderer`、`npm run package:win`、`npm run package:setup` 即可复现构建。
