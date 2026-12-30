# CLI 的 TypeScript 编译范围

[总览与流程图](../../README.md) · [查看原文件](../../../apps/cli/tsconfig.json) · `apps/cli/tsconfig.json` · 8 行

## 文件作用

限定命令行工程的源代码范围和编译产物位置。[CLI 包脚本](../../apps/cli/package.json.md)通过 `tsc -p tsconfig.json` 选中它，公共编译行为继承自 [根配置](../../tsconfig.base.json.md)。

`rootDir` 指定源目录为 `src`，`outDir` 指定目标为 `dist`，因此 [src/cli.ts](../../apps/cli/src/cli.ts.md) 编译成 `dist/cli.js`。改动输出目录时，包的 `bin` 路径和 [根渲染命令](../../package.json.md) 也要对应调整。

## 继承与路径（L1–8）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始配置对象。 |
| 2 | 沿目录回退两层，复用 [根编译选项](../../tsconfig.base.json.md)，包括 NodeNext、声明和源映射。 |
| 3 | 开始覆盖本包特有的选项。 |
| 4 | 将编译结果放在 apps/cli/dist，正好对应 bin 和根 render:hello 路径。 |
| 5 | 以 src 为源目录基准，输出路径去掉 src 这一层。 |
| 6 | 结束编译选项。 |
| 7 | 将 src 下可编译的文件作为输入，导入的引擎声明仍参与类型解析。 |
| 8 | 结束配置。 |
