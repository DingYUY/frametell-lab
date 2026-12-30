# Node 工程共用的编译选项

[总览与流程图](README.md) · [查看原文件](../tsconfig.base.json) · `tsconfig.base.json` · 16 行

## 文件作用

给 [CLI 工程](apps/cli/tsconfig.json.md) 和 [引擎工具工程](packages/engine/tsconfig.json.md) 提供统一的编译约定。两个子配置用 `extends` 继承这里的选项，再分别指定源码和输出目录。[浏览器舞台](packages/engine/tsconfig.runtime.json.md) 有独立的语言目标和 DOM 类型环境。

以 CLI 导入 `renderProject` 为例，NodeNext 解析规则让编译器按 [引擎包](packages/engine/package.json.md) 的 exports 查找工具模块，`declaration` 则让引擎构建时生成供 CLI 读取的声明。`sourceMap` 帮助调试器将编译后的 JS 位置对应回 TypeScript 源码。

## 运行目标和模块解析（L1–6）

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2023"],
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始可被 extends 引用的配置。 |
| 2 | 以下字段都是 TypeScript 编译器选项。 |
| 3 | 目标语法选 ES2023，配合 [根包](package.json.md)的 Node 版本要求。 |
| 4 | 按 NodeNext 判断模块形式，当前两个子包的 type 都是 module。 |
| 5 | 按相应 Node 规则解析导入，包括 [引擎包](packages/engine/package.json.md)的 exports 与 tools/render.js 映射。 |
| 6 | 显式选择 ES2023 核心库，不在此列入 DOM。Node 专有类型来自 @types/node。 |

## 检查和输出（L7–16）

```json
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "declaration": true,
    "sourceMap": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 7 | 开启严格模式，例如可选参数需考虑 undefined。 |
| 8 | 开启 CommonJS 与 ES 模块互操作相关的类型和编译支持。本项目使用 fs 等默认导入。 |
| 9 | 跳过声明文件自身的完整检查，加快检查，仍会检查业务代码如何使用这些声明。 |
| 10 | 允许解析 JSON 模块并推导形状，当前工具没有直接导入 JSON 的语句。 |
| 11 | 打开单文件转换兼容检查，例如纯类型导出需明确标注。 |
| 12 | 构建时生成 .d.ts，CLI 可借此了解 renderProject 的输入和返回类型。 |
| 13 | 生成 .js.map，把构建后位置映射回 .ts，便于调试。 |
| 14 | 检查导入路径的文件名大小写是否一致，减少不同操作系统之间的差异。 |
| 15 | 结束 compilerOptions。 |
| 16 | 结束共享配置，本文件本身未指定编译入口。 |
