# 让示例页找到引擎

[总览与流程图](../../../../README.md) · [查看原文件](../../../../../packages/engine/src/tools/project.ts) · `packages/engine/src/tools/project.ts` · 27 行

> 表中行号对应当前源文件，新增的行前注释与代码合并说明。下方摘录省略这些注释。

## 文件作用

负责将工作区里的引擎包映射到示例项目的 `engine` 子路径。这样不同项目可以共用同一份浏览器脚本，[index.html](../../../../examples/hello-frame/index.html.md) 只需使用固定的相对地址。

> **执行前注意**　L20 会递归移除已有的同名真实目录。函数未校验其类型或指向，只有在该路径可以安全替换时才适合运行。

## 函数与导出值

- **`ENGINE_DIR`（L9）** 是模块加载时计算出的绝对路径。它以当前工具模块的位置为基准，指向工作区里的 `packages/engine`。
- **`linkEngine(projectDir)`（L12–27）** 是本文件唯一的函数。[renderProject](../../../../packages/engine/src/tools/render.ts.md) L63 在确认入口存在后同步调用它。函数以传入的视频项目目录为基准定位 `engine`，清理旧路径，再创建指向 `ENGINE_DIR` 的目录链接。成功时返回新链接的绝对路径。若创建失败，错误向调用方传播，后续浏览器启动会被跳过。

例如，传入 `examples/hello-frame` 时，函数返回的是示例下 `engine` 的绝对路径。渲染器没有接收这个返回值，后续浏览器访问依赖的是磁盘上已创建的链接。

## 从模块位置定位包根（L1–10）

```ts
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENGINE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 引入同步文件系统操作，链接建好后渲染器才会继续。 |
| 3–4 | 引入路径解析和拼接函数。 |
| 5–6 | 把 ES 模块的 file URL 转为当前系统可用的路径，例如处理 Windows 盘符和转义字符。 |
| 7 | 空行，分隔相邻内容，不参与执行或配置。 |
| 8–9 | 从运行中的 dist/tools/project.js 取目录 dist/tools，再回退两级得到 packages/engine。导出的是引擎包根目录，独立于当前命令工作目录。 |
| 10 | 空行，分隔相邻内容，不参与执行或配置。 |

## 重建目录链接（L11–27）

```ts
/** 给视频项目建一个通往引擎目录的链接，这样多个项目可以共用一份引擎。 */
export function linkEngine(projectDir: string): string {
  const linkPath = path.join(path.resolve(projectDir), 'engine');
  try {
    fs.lstatSync(linkPath);
    fs.rmSync(linkPath, { recursive: true, force: true });
  } catch { /* 还没有引擎链接 */ }
  fs.symlinkSync(ENGINE_DIR, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
  return linkPath;
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 11 | 描述链接目的。通过链接复用当前构建结果，改动 stage.ts 后仍需重新打包。 |
| 12 | 导出同步函数，接收视频项目目录，返回链接所在路径。 |
| 13–14 | 将传入目录解析为绝对路径，并追加固定名字 engine。示例中结果是 examples/hello-frame/engine。 |
| 15–16 | 开始尝试清理旧路径。 |
| 17–18 | 用 lstat 查询路径本身，可以识别目标已经失效的符号链接。返回的文件类型没有被读取。 |
| 19–20 | 递归、强制移除该路径。普通链接会被解除，真实目录中的内容也面临删除风险。force 不能保证越过权限错误。 |
| 21–22 | 忽略 L18 或 L20 抛出的所有错误。若清理失败而旧路径还在，L24 可能因为重名而失败。 |
| 23–24 | 先传真实目标 ENGINE_DIR，再传要创建的 linkPath。Windows 创建目录联接 junction，其他系统使用目录符号链接 dir。创建失败会向外抛错。 |
| 25–26 | 返回链接路径。当前调用方只依赖文件系统发生的变化，没有接收返回值。 |
| 27 | 结束函数，渲染完成后链接仍保留，[忽略规则](../../../../.gitignore.md) L8 让 Git 跳过它。 |

## 路径怎样对应

浏览器请求 `examples/hello-frame/engine/dist/runtime/stage.js` 时，文件系统把中间的 `engine` 指向 `packages/engine`。实际读取的是 [引擎构建命令](../../../../packages/engine/package.json.md) L22 生成的 `packages/engine/dist/runtime/stage.js`。这条路径与 CLI 的工作区包链接是两套独立机制。
