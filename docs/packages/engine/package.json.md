# 引擎的包导出与两套构建

[总览与流程图](../../README.md) · [查看原文件](../../../packages/engine/package.json) · `packages/engine/package.json` · 24 行

## 文件作用

把一套源码分成 Node 工具与浏览器舞台两个入口，并声明构建、运行需要的依赖。[CLI 包](../../apps/cli/package.json.md) 按包名导入工具，[示例页](../../examples/hello-frame/index.html.md) 按磁盘路径加载舞台。

## 构建命令与使用方

| 命令或字段 | 产物或检查对象 | 使用方 |
| --- | --- | --- |
| `typecheck` | 分两次检查 [工具工程](../../packages/engine/tsconfig.json.md) 和 [浏览器工程](../../packages/engine/tsconfig.runtime.json.md)，不写出文件 | 根目录的递归类型检查 |
| `build` 前两步 | 在 `dist/tools` 生成 JS、声明与源映射，再检查舞台类型 | CLI 编译时读取声明，运行时加载 JS |
| `build` 最后一步 | esbuild 将 [stage.ts](../../packages/engine/src/runtime/stage.ts.md) 打包为可直接执行的 `dist/runtime/stage.js` | 浏览器加载后执行 `boot()` |
| `exports` | 定义包子路径到类型和运行时文件的映射 | 例如 CLI 导入的 [renderProject](../../packages/engine/src/tools/render.ts.md) 经 `./tools/render.js` 解析 |

## 包身份与公开子路径（L1–12）

```json
{
  "name": "@frametell-lab/engine",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "exports": {
    "./package.json": "./package.json",
    "./tools/*.js": {
      "types": "./dist/tools/*.d.ts",
      "default": "./dist/tools/*.js"
    }
  },
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始包清单。 |
| 2 | 名称必须匹配 CLI 的依赖名和导入路径。 |
| 3 | 包版本为 0.1.0，工作区通过本地目录链接消费。 |
| 4 | 防止意外发布，不妨碍本地引用。 |
| 5 | 按 ES 模块方式解释 Node 侧 .js，工具代码可使用 import.meta.url。 |
| 6 | 声明允许按包名解析的公开路径。未定义根路径 "." 的入口。 |
| 7 | 允许通过包子路径访问这份清单。 |
| 8 | 匹配 tools 下带 .js 后缀的子路径。例如 tools/render.js 中星号对应 render。 |
| 9 | 类型解析器可以找到 dist/tools/render.d.ts，供 [cli.ts](../../apps/cli/src/cli.ts.md) 编译时检查签名。 |
| 10 | 默认运行时解析到 dist/tools/render.js，Node 实际执行这一份。 |
| 11 | 结束条件映射。 |
| 12 | 结束导出表。runtime 没有声明为包子路径。 |

## 运行与构建依赖（L13–19）

```json
  "dependencies": {
    "ffmpeg-static": "^5.2.0",
    "playwright-core": "^1.52.0"
  },
  "devDependencies": {
    "esbuild": "^0.25.10"
  },
```

| 行号 | 用法与作用 |
| ---: | --- |
| 13 | 开始引擎运行依赖。 |
| 14 | [bins.ts](../../packages/engine/src/tools/bins.ts.md) L17 尝试从此包获得 FFmpeg 路径。[工作区设置](../../pnpm-workspace.yaml.md)影响安装阶段的脚本执行。 |
| 15 | [render.ts](../../packages/engine/src/tools/render.ts.md) L5 使用该包的 chromium，负责启动浏览器、页面求值和 CDP 会话。 |
| 16 | 结束运行依赖。 |
| 17 | 开始只用于开发和构建的依赖。 |
| 18 | esbuild 将 [stage.ts](../../packages/engine/src/runtime/stage.ts.md) 打包为浏览器可直接执行的脚本，最终页面不需要加载 esbuild 本身。 |
| 19 | 结束开发依赖。 |

## 检查与构建的先后顺序（L20–24）

```json
  "scripts": {
    "typecheck": "tsc -p tsconfig.json --noEmit && tsc -p tsconfig.runtime.json --noEmit",
    "build": "tsc -p tsconfig.json && tsc -p tsconfig.runtime.json --noEmit && esbuild src/runtime/stage.ts --bundle --format=iife --target=es2022 --outfile=dist/runtime/stage.js"
  }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 20 | 开始包级命令。 |
| 21 | 先按 [工具配置](../../packages/engine/tsconfig.json.md) 检查 Node 源码，再按 [舞台配置](../../packages/engine/tsconfig.runtime.json.md) 检查浏览器源码。两次 --noEmit 均不生成文件，前一步失败就停止。 |
| 22 | 先用 tsc 产出 dist/tools，再只检查舞台，最后用 esbuild 合并依赖，输出立即执行的 IIFE，目标 ES2022。HTML L7 指向最后这个文件。 |
| 23 | 结束命令集合。 |
| 24 | 结束包清单。 |
