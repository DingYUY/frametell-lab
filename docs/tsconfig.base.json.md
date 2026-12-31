# Node 工程共用的编译选项

[总览与流程图](README.md) · [查看原文件](../tsconfig.base.json) · `tsconfig.base.json` · 29 行

## 文件作用

给 [CLI 工程](apps/cli/tsconfig.json.md) 和 [引擎工具工程](packages/engine/tsconfig.json.md) 提供统一的编译约定。两个子配置用 `extends` 继承这里的选项，再分别指定源码和输出目录。[浏览器舞台](packages/engine/tsconfig.runtime.json.md) 有独立的语言目标和 DOM 类型环境。

以 CLI 导入 `renderProject` 为例，NodeNext 解析规则让编译器按 [引擎包](packages/engine/package.json.md) 的 exports 查找工具模块，`declaration` 则让引擎构建时生成供 CLI 读取的声明。`sourceMap` 帮助调试器将编译后的 JS 位置对应回 TypeScript 源码。

## 运行目标和模块解析（L1–11）

```jsonc
{
  // CLI 和引擎工具通过 extends 共享配置，浏览器舞台另有独立配置。
  "compilerOptions": {
    // 生成面向现代 Node 环境的语法，项目要求 Node 22 或更高版本。
    "target": "ES2023",
    // 依据所在包的 type 字段确定模块格式，当前两个包都使用 ES 模块。
    "module": "NodeNext",
    // 按 Node 规则查找包导出，让 CLI 能解析引擎的 tools 子路径。
    "moduleResolution": "NodeNext",
    // 指定 ES 标准库，Node 的 process 和 Buffer 等类型由 @types/node 提供。
    "lib": ["ES2023"],
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始可被 extends 引用的配置。 |
| 2–3 | 以下字段都是 TypeScript 编译器选项。 |
| 4–5 | 目标语法选 ES2023，配合 [根包](package.json.md)的 Node 版本要求。 |
| 6–7 | 按 NodeNext 判断模块形式，当前两个子包的 type 都是 module。 |
| 8–9 | 按相应 Node 规则解析导入，包括 [引擎包](packages/engine/package.json.md)的 exports 与 tools/render.js 映射。 |
| 10–11 | 显式选择 ES2023 核心库，不在此列入 DOM。Node 专有类型来自 @types/node。 |

## 检查和输出（L12–29）

```jsonc
    // 强制处理可选值，例如未指定的输出文件名和进度回调。
    "strict": true,
    // 兼容 CommonJS 模块的默认导入写法，便于与 ES 模块一起使用。
    "esModuleInterop": true,
    // 减少依赖声明的重复检查，保留对项目源码的类型检查。
    "skipLibCheck": true,
    // 允许导入 JSON 并推导字段类型，当前工具未直接使用此能力。
    "resolveJsonModule": true,
    // 报告依赖跨文件类型信息才能正确转译的写法。
    "isolatedModules": true,
    // 生成 .d.ts 供 CLI 读取引擎导出的函数签名。
    "declaration": true,
    // 生成 .js.map，便于从编译后的调用位置追溯 TypeScript 源码。
    "sourceMap": true,
    // 检查导入路径的大小写，减少跨平台构建时的文件定位问题。
    "forceConsistentCasingInFileNames": true
  }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 12–13 | 开启严格模式，例如可选参数需考虑 undefined。 |
| 14–15 | 开启 CommonJS 与 ES 模块互操作相关的类型和编译支持。本项目使用 fs 等默认导入。 |
| 16–17 | 跳过声明文件自身的完整检查，加快检查，仍会检查业务代码如何使用这些声明。 |
| 18–19 | 允许解析 JSON 模块并推导形状，当前工具没有直接导入 JSON 的语句。 |
| 20–21 | 打开单文件转换兼容检查，例如纯类型导出需明确标注。 |
| 22–23 | 构建时生成 .d.ts，CLI 可借此了解 renderProject 的输入和返回类型。 |
| 24–25 | 生成 .js.map，把构建后位置映射回 .ts，便于调试。 |
| 26–27 | 检查导入路径的文件名大小写是否一致，减少不同操作系统之间的差异。 |
| 28 | 结束 compilerOptions。 |
| 29 | 结束共享配置，本文件本身未指定编译入口。 |
