# 命令行如何发起一次渲染

[总览与流程图](../../../README.md) · [查看原文件](../../../../apps/cli/src/cli.ts) · `apps/cli/src/cli.ts` · 56 行

> 表中行号对应当前源文件，新增的行前注释与代码合并说明。下方摘录省略这些注释。

## 文件作用

这是用户命令进入渲染引擎的入口。[根脚本](../../../package.json.md)在 Node 中运行编译后的 `apps/cli/dist/cli.js`。本文件读取命令行，把字符串转换成 [renderProject](../../../packages/engine/src/tools/render.ts.md) 需要的目录和选项，并将进度、摘要或错误写到终端。

## 函数与回调

| 定义位置 | 谁调用、传入什么 | 功能与结果 |
| --- | --- | --- |
| `flagValue(args, flag)` L5–10 | `main` 传入剩余参数数组和选项名 | 在数组中找第一次出现的选项，返回其后的字符串。未找到或后面没有值时返回 `undefined`。默认值和数值校验由调用方决定。 |
| `main()` L13–48 | 模块末尾 L51 调用，参数来自 `process.argv` | 解析子命令、目录、帧率和文件名，等待渲染完成并打印结果。正常完成时返回的 `Promise<void>` 不携带摘要，异常会传给末尾的错误回调。 |
| `onProgress` L40–43 | 渲染器 L123 回传 `frame`、`totalFrames` 和 `elapsedMs` | 格式化已提交帧数和实际耗时，向标准输出写一行进度。这个回调由引擎决定何时触发。 |
| `main().catch` 的回调 L51–56 | `main` 返回的 Promise 被拒绝时接收错误值 | 提取错误信息，写到标准错误并以状态码 1 退出。导入阶段的异常发生在注册回调之前。 |

**看一个参数如何传到底。** 对于 `render examples/hello-frame --fps 24`，`flagValue` 取到字符串 `"24"`，`main` 把它转为数字 24，渲染器再用场景的 3 秒算出 72 帧。帧率取自命令行，时长取自 [场景文件](../../../examples/hello-frame/scene.js.md)。

## 导入与选项查找（L1–11）

```ts
import { renderProject } from '@frametell-lab/engine/tools/render.js';

function flagValue(args: string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 通过 [引擎包的 exports](../../../packages/engine/package.json.md) 导入具名函数。静态依赖先求值，[bins.ts](../../../packages/engine/src/tools/bins.ts.md) L40 的 FFmpeg 探测可能先于 main 失败。 |
| 3 | 空行，分隔相邻内容，不参与执行或配置。 |
| 4–5 | 定义取值函数。args 是候选参数数组，flag 是要找的名称，返回字符串或 undefined。 |
| 6–7 | 查找第一次完全相等的参数，找不到得到 -1。重复选项只取第一次，`--fps=30` 不会匹配。 |
| 8–9 | 找到就读下一个元素，末尾越界或没找到都得到 undefined。这里不会判断下一个词是否也是选项。 |
| 10 | 结束辅助函数。 |
| 11 | 空行，分隔相邻内容，不参与执行或配置。 |

## 位置参数与校验（L12–30）

```ts
async function main(): Promise<void> {
  const [command, projectDir = 'examples/hello-frame', ...rest] = process.argv.slice(2);
  if (command !== 'render') {
    console.log('Usage: frametell render <project-dir> [--fps 30] [--out video.mp4]');
    process.exit(command ? 1 : 0);
  }

  const fps = Number(flagValue(rest, '--fps') || 30);
  if (!Number.isFinite(fps) || fps <= 0) throw new Error(`Invalid --fps value: ${flagValue(rest, '--fps')}`);
  const output = flagValue(rest, '--out') || 'hello-frame.mp4';
```

| 行号 | 用法与作用 |
| ---: | --- |
| 12–13 | 异步入口返回 Promise<void>，完成时没有业务返回值，失败可在 L51 捕获。 |
| 14–15 | 去掉 Node 路径和脚本路径。解构取子命令、项目目录、剩余选项。默认目录仅在第二项缺失时生效，`render --fps 60` 会把 --fps 当目录。 |
| 16–17 | 只接受精确的小写 render。无参数也进入这个分支。 |
| 18–19 | 将用法写到标准输出，方括号表示可选项。 |
| 20–21 | 传入非空未知命令时以 1 退出，无命令通常以 0 退出。两种情况都不会调用渲染器。 |
| 22 | 结束用法分支。 |
| 23 | 空行，分隔相邻内容，不参与执行或配置。 |
| 24–25 | 从 rest 取 --fps，缺值或空字符串回退到 30，再用 Number 转为数字。字符串 "0" 会转成 0。 |
| 26–27 | 用有限性和正数检查拦住 NaN、无穷大、零和负数。错误包含原参数，由 L51 处理。正小数也能通过。 |
| 28–29 | 读取 --out，缺省值为 hello-frame.mp4，覆盖引擎独立调用时的 video.mp4 默认值。 |
| 30 | 空行，分隔相邻内容，不参与执行或配置。 |

## 进度回调和结果（L31–49）

```ts
  console.log(`Rendering ${projectDir} at ${fps} fps...`);
  const summary = await renderProject(projectDir, {
    fps,
    output,
    onProgress: ({ frame, totalFrames, elapsedMs }) => {
      console.log(`  frame ${frame}/${totalFrames} (${(elapsedMs / 1000).toFixed(1)}s)`);
    },
  });

  console.log(`Done: ${summary.outFile} (${summary.duration}s, ${summary.totalFrames} frames, ${(summary.bytes / 1024).toFixed(1)} KB)`);
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 31–32 | 先打印输入目录和请求帧率，此时尚未验证 index.html 是否存在。 |
| 33–34 | 调用引擎并等待最终摘要。等待期间引擎可以多次调用下面的进度函数。 |
| 35–36 | 对象属性简写，传入帧率。引擎 L65 会把小于 1 的正数提升至 1。 |
| 37–38 | 把输出名称交给引擎 L71 拼接，普通文件名会写入项目的 out 子目录。 |
| 39–40 | 用解构读取已写帧数、计划总数和实际耗时。[render.ts](../../../packages/engine/src/tools/render.ts.md) L121–123 决定回调频率。 |
| 41–42 | 把毫秒除以 1000 并保留一位小数。这里显示的是处理耗时，视频内的时钟使用帧序号计算。 |
| 43 | 结束回调，尾逗号属于选项对象。 |
| 44 | 结束选项并等待 renderProject 的 Promise 成功，出错会跳过 L47。 |
| 45 | 空行，分隔相邻内容，不参与执行或配置。 |
| 46–47 | 打印路径、场景秒数、计划帧数与文件大小。字节数除以 1024 后保留一位，日志标签为 KB。 |
| 48 | 结束 main 定义，此处尚未启动它。 |
| 49 | 空行，分隔相邻内容，不参与执行或配置。 |

## 异步错误出口（L50–56）

```ts
main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
```

| 行号 | 用法与作用 |
| ---: | --- |
| 50–51 | 实际调用 main 并为其拒绝结果注册处理器。unknown 要求先区分错误类型。 |
| 52–53 | Error 实例只打印 message，其余值转字符串，输出到标准错误。 |
| 54–55 | 以非零状态通知调用脚本失败。 |
| 56 | 结束 catch 注册。 |

## 跟一次参数传递

在仓库根目录，`node apps/cli/dist/cli.js render examples/hello-frame --fps 24 --out demo.mp4` 会得到 `rest = ['--fps', '24', '--out', 'demo.mp4']`。使用 [示例场景](../../../examples/hello-frame/scene.js.md) 的 3 秒时长时，引擎计划写 72 帧，分别在第 24、48、72 帧报告进度。

运行前先看 [链接替换逻辑](../../../packages/engine/src/tools/project.ts.md)。已有的项目子目录 `engine` 会被移除，同名输出也会被覆盖。
