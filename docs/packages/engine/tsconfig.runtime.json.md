# 浏览器舞台的类型检查

[总览与流程图](../../README.md) · [查看原文件](../../../packages/engine/tsconfig.runtime.json) · `packages/engine/tsconfig.runtime.json` · 13 行

## 文件作用

为 [stage.ts](../../packages/engine/src/runtime/stage.ts.md) 提供浏览器环境的类型检查。DOM 类型让编译器能检查 `mountStage` 对元素的操作，严格检查要求 `q` 正确处理选择器找不到元素的情况。

这里的 `noEmit` 让 tsc 只做检查。[引擎构建脚本](../../packages/engine/package.json.md) 确认检查通过后，再由 esbuild 生成页面要加载的 `stage.js`。本配置独立于 [Node 基础配置](../../tsconfig.base.json.md)。

## 面向 DOM 的独立配置（L1–13）

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM"],
    "strict": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src/runtime/**/*.ts"]
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始配置，未使用 extends。 |
| 2 | 声明本工程编译器选项。 |
| 3 | 按 ES2022 目标检查，和 esbuild 的目标保持一致。 |
| 4 | 在检查阶段使用 ESNext 模块语义。最终 IIFE 形式由 esbuild 决定。 |
| 5 | 按打包器方式解析模块，适用于最终由打包工具处理的路径。 |
| 6 | 加载 ES2022 标准库和 DOM 类型，让 document、HTMLElement 和 ParentNode 可参与检查。 |
| 7 | 启用严格检查，例如 querySelector 返回的 null 需要处理。 |
| 8 | 跳过声明文件内部检查，源码使用这些类型的地方仍会检查。 |
| 9 | 限制依赖跨文件类型信息才能正确转换的写法，方便按文件转译。 |
| 10 | 禁止这次 tsc 输出 JS 或声明。dist/runtime/stage.js 由另一条命令生成。 |
| 11 | 结束选项。 |
| 12 | 只匹配 src/runtime 目录下的 TypeScript 源码，当前入口是 stage.ts。 |
| 13 | 结束配置。 |
