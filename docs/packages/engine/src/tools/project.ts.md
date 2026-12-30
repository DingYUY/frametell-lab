# 让示例页找到引擎

[总览与流程图](../../../../README.md) · [查看原文件](../../../../../packages/engine/src/tools/project.ts) · `packages/engine/src/tools/project.ts` · 16 行

[renderProject](../../../../packages/engine/src/tools/render.ts.md) L38 调用此函数，给 [index.html](../../../../examples/hello-frame/index.html.md) L7 的相对路径提供落点。

> **执行前注意**　若项目已有名为 `engine` 的真实目录，L12 也会递归移除它。代码未校验其类型或指向。请只在可安全替换这个路径的项目中运行。

## 从模块位置定位包根（L1–6）

```ts
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENGINE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 引入同步文件系统操作，链接建好后渲染器才会继续。 |
| 2 | 引入路径解析和拼接函数。 |
| 3 | 把 ES 模块的 file URL 转为当前系统可用的路径，例如处理 Windows 盘符和转义字符。 |
| 4 | 空行，分隔相邻内容，不参与执行或配置。 |
| 5 | 从运行中的 dist/tools/project.js 取目录 dist/tools，再回退两级得到 packages/engine。导出的是引擎包根目录，独立于当前命令工作目录。 |
| 6 | 空行，分隔相邻内容，不参与执行或配置。 |

## 重建目录链接（L7–16）

```ts
/** 把工作区里的引擎目录链接到视频项目里，HTML 直接加载它，不用复制一份。 */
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
| 7 | 描述链接目的。通过链接复用当前构建结果，改动 stage.ts 后仍需重新打包。 |
| 8 | 导出同步函数，接收视频项目目录，返回链接所在路径。 |
| 9 | 将传入目录解析为绝对路径，并追加固定名字 engine。示例中结果是 examples/hello-frame/engine。 |
| 10 | 开始尝试清理旧路径。 |
| 11 | 用 lstat 查询路径本身，可以识别目标已经失效的符号链接。返回的文件类型没有被读取。 |
| 12 | 递归、强制移除该路径。普通链接会被解除，真实目录中的内容也面临删除风险。force 不能保证越过权限错误。 |
| 13 | 忽略 L11 或 L12 抛出的所有错误。若清理失败而旧路径还在，L14 可能因为重名而失败。 |
| 14 | 先传真实目标 ENGINE_DIR，再传要创建的 linkPath。Windows 创建目录联接 junction，其他系统使用目录符号链接 dir。创建失败会向外抛错。 |
| 15 | 返回链接路径。当前调用方只依赖文件系统发生的变化，没有接收返回值。 |
| 16 | 结束函数，渲染完成后链接仍保留，[忽略规则](../../../../.gitignore.md) L5 让 Git 跳过它。 |

## 路径怎样对应

浏览器请求 `examples/hello-frame/engine/dist/runtime/stage.js` 时，文件系统把中间的 `engine` 指向 `packages/engine`。实际读取的是 [引擎构建命令](../../../../packages/engine/package.json.md) L22 生成的 `packages/engine/dist/runtime/stage.js`。这条路径与 CLI 的工作区包链接是两套独立机制。
