# pnpm 如何发现包和处理安装脚本

[总览与流程图](README.md) · [查看原文件](../pnpm-workspace.yaml) · `pnpm-workspace.yaml` · 13 行

## 文件作用

pnpm 在工作区根目录读取本文件，确定哪些子目录作为包参与安装和递归命令，并决定允许哪些依赖运行安装构建脚本。

- `packages` 将 [CLI](apps/cli/package.json.md) 与 [引擎](packages/engine/package.json.md) 纳入同一工作区。CLI 的 `workspace:*` 因此能引用本地引擎，实际链接记录在 [锁文件](pnpm-lock.yaml.md) L22。
- `allowBuilds` 影响依赖安装阶段。即使锁文件列出了 ffmpeg-static，仍需由 [findFfmpeg()](packages/engine/src/tools/bins.ts.md) 判断运行时可以使用哪一个 FFmpeg。

## 工作区成员（L1–7）

```yaml
# 这些目录中的子包会参加工作区安装和递归构建。
packages:
  # 发现本地引擎，供 CLI 通过 workspace:* 引用。
  - "packages/*"
  # 发现命令行应用，根脚本会直接运行它的构建产物。
  - "apps/*"
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 开始声明子包目录模式。工作区根也会出现在锁文件中。 |
| 3–4 | 匹配 packages 下一级的包，目前包含 [engine](packages/engine/package.json.md)。 |
| 5–6 | 匹配 apps 下一级的包，目前包含 [cli](apps/cli/package.json.md)。examples 没有被这里作为包扫描。 |
| 7 | 空行，分隔相邻内容，不参与执行或配置。 |

## 安装构建策略（L8–13）

```yaml
# 控制依赖安装时的构建脚本，与项目手动执行的 pnpm build 分开。
allowBuilds:
  # 允许 esbuild 准备打包浏览器舞台所需的平台程序。
  esbuild: true
  # 跳过 FFmpeg 下载脚本，运行时由 bins.ts 探测可用的编码器。
  ffmpeg-static: false
```

| 行号 | 用法与作用 |
| ---: | --- |
| 8–9 | 列出依赖在安装时的构建许可，与项目自己的 pnpm build 脚本分开。 |
| 10–11 | 允许 esbuild 运行安装构建脚本，后续由引擎构建命令使用其可执行程序。 |
| 12–13 | 禁用 ffmpeg-static 的安装构建脚本，因此不能仅凭已安装 npm 包就断定二进制可用。[bins.ts](packages/engine/src/tools/bins.ts.md) 还会尝试环境变量或系统命令。 |
