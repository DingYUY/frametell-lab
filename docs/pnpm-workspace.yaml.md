# pnpm 如何发现包和处理安装脚本

[总览与流程图](README.md) · [查看原文件](../pnpm-workspace.yaml) · `pnpm-workspace.yaml` · 7 行

## 文件作用

pnpm 在工作区根目录读取本文件，确定哪些子目录作为包参与安装和递归命令，并决定允许哪些依赖运行安装构建脚本。

- `packages` 将 [CLI](apps/cli/package.json.md) 与 [引擎](packages/engine/package.json.md) 纳入同一工作区。CLI 的 `workspace:*` 因此能引用本地引擎，实际链接记录在 [锁文件](pnpm-lock.yaml.md) L22。
- `allowBuilds` 影响依赖安装阶段。即使锁文件列出了 ffmpeg-static，仍需由 [findFfmpeg()](packages/engine/src/tools/bins.ts.md) 判断运行时可以使用哪一个 FFmpeg。

## 工作区成员（L1–4）

```yaml
packages:
  - "packages/*"
  - "apps/*"
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始声明子包目录模式。工作区根也会出现在锁文件中。 |
| 2 | 匹配 packages 下一级的包，目前包含 [engine](packages/engine/package.json.md)。 |
| 3 | 匹配 apps 下一级的包，目前包含 [cli](apps/cli/package.json.md)。examples 没有被这里作为包扫描。 |
| 4 | 空行，分隔相邻内容，不参与执行或配置。 |

## 安装构建策略（L5–7）

```yaml
allowBuilds:
  esbuild: true
  ffmpeg-static: false
```

| 行号 | 用法与作用 |
| ---: | --- |
| 5 | 列出依赖在安装时的构建许可，与项目自己的 pnpm build 脚本分开。 |
| 6 | 允许 esbuild 运行安装构建脚本，后续由引擎构建命令使用其可执行程序。 |
| 7 | 禁用 ffmpeg-static 的安装构建脚本，因此不能仅凭已安装 npm 包就断定二进制可用。[bins.ts](packages/engine/src/tools/bins.ts.md) 还会尝试环境变量或系统命令。 |
