# 引擎的 Node 编译配置

[总览与流程图](../../README.md) · [查看原文件](../../../packages/engine/tsconfig.json) · `packages/engine/tsconfig.json` · 8 行

## 文件作用

为 [引擎构建脚本](../../packages/engine/package.json.md) 的第一条 tsc 命令选定 Node 源文件，并保持工具的输出路径与包导出表一致。

[bins.ts](../../packages/engine/src/tools/bins.ts.md)、[project.ts](../../packages/engine/src/tools/project.ts.md) 和 [render.ts](../../packages/engine/src/tools/render.ts.md) 从 `src/tools` 编译到 `dist/tools`。这个层级也让 `project.js` 向上两层就能定位引擎包根目录。[浏览器配置](../../packages/engine/tsconfig.runtime.json.md) 单独负责舞台。

## 将 tools 单独编译（L1–8）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist/tools",
    "rootDir": "./src/tools/"
  },
  "include": ["src/tools/**/*.ts"]
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始工具工程配置。 |
| 2 | 继承 [仓库基础配置](../../tsconfig.base.json.md)，包括 ES2023、NodeNext、声明文件与 source map。 |
| 3 | 开始本地编译选项。 |
| 4 | 将结果放在 dist/tools，和包导出表中的路径一致。 |
| 5 | 以 src/tools 为源根，因此 render.ts 只在输出目录下生成一层 render.js，也保持 [project.ts](../../packages/engine/src/tools/project.ts.md) 的目录推导成立。 |
| 6 | 结束本地选项。 |
| 7 | 递归选取 src/tools 内的 .ts 文件，当前包括 bins、project 和 render，未选取 stage.ts。 |
| 8 | 结束配置。 |
