# 浏览器舞台的类型检查

[总览与流程图](../../README.md) · [查看原文件](../../../packages/engine/tsconfig.runtime.json) · `packages/engine/tsconfig.runtime.json` · 23 行

## 文件作用

为 [stage.ts](../../packages/engine/src/runtime/stage.ts.md) 提供浏览器环境的类型检查。DOM 类型让编译器能检查 `mountStage` 对元素的操作，严格检查要求 `q` 正确处理选择器找不到元素的情况。

这里的 `noEmit` 让 tsc 只做检查。[引擎构建脚本](../../packages/engine/package.json.md) 确认检查通过后，再由 esbuild 生成页面要加载的 `stage.js`。本配置独立于 [Node 基础配置](../../tsconfig.base.json.md)。

## 面向 DOM 的独立配置（L1–23）

```jsonc
{
  // 浏览器舞台单独检查，避免继承 Node 工具的模块和输出设置。
  "compilerOptions": {
    // 与 esbuild 的目标版本一致，避免两步对目标语法的假设不同。
    "target": "ES2022",
    // 保留 ES 模块语义，最终由 esbuild 打包为可直接执行的脚本。
    "module": "ESNext",
    // 按打包器的规则解析依赖，配合引擎构建脚本中的 bundle 步骤。
    "moduleResolution": "bundler",
    // DOM 提供 document、HTMLElement 等舞台挂载需要的类型。
    "lib": ["ES2022", "DOM"],
    // 严格检查可空值，避免直接操作找不到的页面元素。
    "strict": true,
    // 跳过声明文件内部检查，舞台调用这些类型时仍会接受检查。
    "skipLibCheck": true,
    // 提前发现不能按单文件独立转换的写法，便于 esbuild 处理。
    "isolatedModules": true,
    // tsc 仅检查类型，dist/runtime/stage.js 交给 esbuild 生成。
    "noEmit": true
  },
  // 只让浏览器端源码进入此工程，避免与 Node 工具混编。
  "include": ["src/runtime/**/*.ts"]
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始配置，未使用 extends。 |
| 2–3 | 声明本工程编译器选项。 |
| 4–5 | 按 ES2022 目标检查，和 esbuild 的目标保持一致。 |
| 6–7 | 在检查阶段使用 ESNext 模块语义。最终 IIFE 形式由 esbuild 决定。 |
| 8–9 | 按打包器方式解析模块，适用于最终由打包工具处理的路径。 |
| 10–11 | 加载 ES2022 标准库和 DOM 类型，让 document、HTMLElement 和 ParentNode 可参与检查。 |
| 12–13 | 启用严格检查，例如 querySelector 返回的 null 需要处理。 |
| 14–15 | 跳过声明文件内部检查，源码使用这些类型的地方仍会检查。 |
| 16–17 | 限制依赖跨文件类型信息才能正确转换的写法，方便按文件转译。 |
| 18–19 | 禁止这次 tsc 输出 JS 或声明。dist/runtime/stage.js 由另一条命令生成。 |
| 20 | 结束选项。 |
| 21–22 | 只匹配 src/runtime 目录下的 TypeScript 源码，当前入口是 stage.ts。 |
| 23 | 结束配置。 |
