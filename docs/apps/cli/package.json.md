# CLI 包与命令映射

[总览与流程图](../../README.md) · [查看原文件](../../../apps/cli/package.json) · `apps/cli/package.json` · 9 行

## 文件作用

定义命令行包的身份、可执行入口和本地依赖。pnpm 根据 `workspace:*` 将 [引擎包](../../packages/engine/package.json.md) 作为本地依赖，Node 运行 [CLI](../../apps/cli/src/cli.ts.md) 时才能解析它导入的工具模块。

## 命令和入口的关系

`build` 读取 [本包编译配置](../../apps/cli/tsconfig.json.md) 生成 `dist/cli.js`。`typecheck` 使用同一份配置，只报告类型问题。`bin` 把命令名 `frametell` 映射到构建结果，[根脚本](../../package.json.md)直接用 Node 执行这个文件。实际的参数解析在 `main()` 中。

## 包身份、入口与依赖（L1–9）

```json
{
  "name": "@frametell-lab/cli",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "bin": { "frametell": "./dist/cli.js" },
  "dependencies": { "@frametell-lab/engine": "workspace:*" },
  "scripts": { "typecheck": "tsc -p tsconfig.json --noEmit", "build": "tsc -p tsconfig.json" }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始 CLI 包清单。 |
| 2 | 使用作用域名称区分同一工作区的 engine 和 cli。 |
| 3 | 声明本地包版本 0.1.0。 |
| 4 | 阻止常规发布，仍可在工作区内引用。 |
| 5 | 让 Node 以 ES 模块方式解释 dist/cli.js 中的 import。 |
| 6 | 声明命令名 frametell 及其目标文件。目标需先构建，源码没有 shebang，根脚本显式使用 node 启动。 |
| 7 | `workspace:*` 要求使用本地引擎，[锁文件](../../pnpm-lock.yaml.md) L22 指向 ../../packages/engine。[cli.ts](../../apps/cli/src/cli.ts.md) L1 通过该包的 exports 找到 render。 |
| 8 | typecheck 只做检查，build 按 [CLI 编译配置](../../apps/cli/tsconfig.json.md)生成 JS、声明和源映射。两者都通过 -p 选择配置。 |
| 9 | 结束清单。 |
