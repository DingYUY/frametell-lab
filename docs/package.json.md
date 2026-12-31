# 根包与常用命令

[总览与流程图](README.md) · [查看原文件](../package.json) · `package.json` · 17 行

> package.json 使用严格 JSON。下文的 // 注释只用于阅读，行号仍对应原文件。

## 文件作用

根清单统一声明开发环境、共享编译工具和仓库级命令。pnpm 根据 [工作区配置](pnpm-workspace.yaml.md) 发现子包，依据 [锁文件](pnpm-lock.yaml.md) 安装指定版本。这里的 scripts 是由 pnpm 启动的命令。

## 三个命令各自负责什么

| 命令 | 执行顺序 | 结果 |
| --- | --- | --- |
| `pnpm build` | 先运行 [引擎构建](packages/engine/package.json.md)，再运行 [CLI 构建](apps/cli/package.json.md) | 生成 Node 工具、浏览器舞台与 CLI 入口。 |
| `pnpm typecheck` | 先 build，再运行各包的 typecheck | 先确保引擎声明可用，再检查两个子包，因此也会更新 dist。 |
| `pnpm render:hello` | Node 启动已构建的 [CLI](apps/cli/src/cli.ts.md) | 以 30 fps 渲染示例。若只改了 TypeScript 源码，须先更新编译产物。 |

## 包身份与环境（L1–7）

```jsonc
{
  // 将工作区根包命名为 frametell-lab，子包有各自的作用域名称。
  "name": "frametell-lab",
  // 标记为私有，防止意外发布根包。
  "private": true,
  // 为该包范围内的 .js 选择 ES 模块语义。子包也各自声明了 type。
  "type": "module",
  // 开始声明运行工具所需的环境。
  "engines": {
    // 项目要求 Node.js 22 或更新版本。这里不负责安装或切换 Node。
    "node": ">=22"
  },
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 开始根包清单，整个文件是一个 JSON 对象。 |
| 2 | 将工作区根包命名为 `frametell-lab`，子包有各自的作用域名称。 |
| 3 | 标记为私有，防止意外发布根包。 |
| 4 | 为该包范围内的 .js 选择 ES 模块语义。子包也各自声明了 type。 |
| 5 | 开始声明运行工具所需的环境。 |
| 6 | 项目要求 Node.js 22 或更新版本。这里不负责安装或切换 Node。 |
| 7 | 结束 engines，逗号表示还有同级字段。 |

## 脚本如何串起来（L8–12）

```jsonc
  // 定义在仓库根目录执行的 pnpm 脚本。
  "scripts": {
    // pnpm typecheck 先执行下一行的构建，成功后再递归检查。这样 CLI 可以读取引擎生成的类型声明，此命令也会写入 dist。
    "typecheck": "pnpm build && pnpm -r typecheck",
    // pnpm build 按工作区依赖顺序运行子包 build。引擎先产出工具和舞台，CLI再编译。
    "build": "pnpm -r build",
    // pnpm render:hello 用 Node 执行编译好的 命令行入口，项目目录是 examples/hello-frame，帧率 30。它不会自动重新编译。
    "render:hello": "node apps/cli/dist/cli.js render examples/hello-frame --fps 30"
  },
```

| 行号 | 用法与作用 |
| ---: | --- |
| 8 | 定义在仓库根目录执行的 pnpm 脚本。 |
| 9 | `pnpm typecheck` 先执行下一行的构建，成功后再递归检查。这样 CLI 可以读取引擎生成的类型声明，此命令也会写入 dist。 |
| 10 | `pnpm build` 按工作区依赖顺序运行子包 build。[引擎](packages/engine/package.json.md)先产出工具和舞台，[CLI](apps/cli/package.json.md)再编译。 |
| 11 | `pnpm render:hello` 用 Node 执行编译好的 [命令行入口](apps/cli/src/cli.ts.md)，项目目录是 examples/hello-frame，帧率 30。它不会自动重新编译。 |
| 12 | 结束脚本表。 |

## 共享开发工具（L13–17）

```jsonc
  // 开发依赖供工作区构建和类型检查使用。
  "devDependencies": {
    // Node 类型声明给 process、Buffer 和 node:fs 等提供类型。^22.15.0 允许同主版本兼容更新。
    "@types/node": "^22.15.0",
    // 提供 tsc 编译器。^5.9.3 是请求范围，锁文件 L16 选定 5.9.3。
    "typescript": "^5.9.3"
  }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 13 | 开发依赖供工作区构建和类型检查使用。 |
| 14 | Node 类型声明给 process、Buffer 和 node:fs 等提供类型。^22.15.0 允许同主版本兼容更新。 |
| 15 | 提供 tsc 编译器。^5.9.3 是请求范围，锁文件 L16 选定 5.9.3。 |
| 16 | 结束开发依赖表。 |
| 17 | 结束根包清单。 |
