# 从项目目录到 H.264 视频

[总览与流程图](../../../../README.md) · [查看原文件](../../../../../packages/engine/src/tools/render.ts) · `packages/engine/src/tools/render.ts` · 140 行

> 表中行号对应当前源文件，新增的行前注释与代码合并说明。下方摘录省略这些注释。

## 文件作用

这是 Node 侧的渲染入口。[CLI](../../../../apps/cli/src/cli.ts.md) 将项目目录和选项传入 `renderProject`。它调用 [项目工具](../../../../packages/engine/src/tools/project.ts.md) 链接页面资源，用 [程序查找工具](../../../../packages/engine/src/tools/bins.ts.md) 确定浏览器和编码器，再把 [舞台](../../../../packages/engine/src/runtime/stage.ts.md) 绘制的每一帧送给 FFmpeg，最后把成片信息返回给 CLI。

## 函数与回调

### 主流程和三个辅助函数

| 定义位置 | 何时调用、传入什么 | 功能与返回值 |
| --- | --- | --- |
| `renderProject(projectDir, options)` L54–140 | CLI L34 调用。必填项目目录，可选帧率、文件名和进度回调 | 准备目录、启动浏览器和编码器、驱动帧循环。成功时返回的 `Promise<RenderSummary>` 提供路径、场景时长、帧率、计划帧数和字节数。入口缺失、时长无效或编码退出码异常等会使 Promise 被拒绝。 |
| `spawnEncoder(fps, outFile)` L30–40 | 总帧数确定后在 L104 调用一次 | 用帧率和输出路径拼装 FFmpeg 参数，启动子进程并立即交回进程对象。L119 通过它写图片，L130 才确认进程结束。 |
| `writeFrame(ff, jpeg, closed)` L48–51 | 每张截图解码为 Buffer 后由 L119 调用 | 把图片写到标准输入。如果管道积压，就等待可继续写入或进程关闭。返回的 `Promise<void>` 只表示这一步等待结束，编码是否成功要看退出码。 |
| `closeSafely(browser)` L43–45 | 进入 L84 的 try 后，无论成功或异常，L138 都会调用 | 请求关闭浏览器，返回一个等待关闭或 3 秒计时先结束的 Promise。若超时只停止等待，不保证浏览器已退出。 |

### 哪些回调在等待什么

| 行号 | 执行位置与触发条件 | 实际效果 |
| --- | --- | --- |
| L45 | Node 中的 `catch` 回调和计时 Promise 执行器 | 空回调吸收关闭失败。另一个回调把完成函数 `r` 交给计时器，3 秒后兑现，以限制等待时长。 |
| L50 | 写入返回 false 时创建的 Promise 执行器 | 把 `r` 注册成一次性 `drain` 监听器，恢复可写时唤醒循环。若 `closed` 先兑现，也能结束等待。 |
| L88 | 页面出现未捕获错误时，Node 监听器接收 `err` | 打印错误信息。监听器没有抛出错误，后续仍可能继续截图。 |
| L93 | 浏览器执行第一个 `page.evaluate` 回调 | 读取页面的 `__ready`，等待其兑现，把时长传回 Node。 |
| L106 | Node 构造 `closed` 时执行 | 将 `resolve` 注册为 FFmpeg 的 `close` 监听器。关闭时的退出码会成为 Promise 的结果，供 L50 和 L130 共用。 |
| L108 | FFmpeg 标准输入流发生错误时 | 空函数接收流错误，不记录信息，也不处理子进程本身的错误。 |
| L115 | 浏览器执行第二个 `page.evaluate` 回调 | 接收 Node 传入的 `frame / fps` 秒数，调用页面的 `ENGINE.renderAt(t)`。画面更新后才发起随后的截图。 |
| L123 | Node 调用外部传入的 `onProgress` | 向 CLI 传递已提交帧数、计划总数和处理耗时。回调的具体打印逻辑在 [cli.ts](../../../../apps/cli/src/cli.ts.md) L40–43。 |

## 依赖和固定尺寸（L1–18）

```ts
import { spawn, type ChildProcessByStdio } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { Writable } from 'node:stream';
import { chromium, type Browser } from 'playwright-core';
import { FFMPEG, findChrome } from './bins.js';
import { linkEngine } from './project.js';

const STAGE = { width: 1920, height: 1080 } as const;
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 从 Node 子进程模块导入 spawn 以及仅用于类型检查的 ChildProcessByStdio。前者在 L39 真正启动编码器。 |
| 3–4 | 同步检查入口、创建输出目录并在编码后读取文件大小。 |
| 5–6 | 用 resolve 和 join 根据本机路径规则组织输入输出。 |
| 7–8 | 只导入 Writable 类型，标明父进程能向 FFmpeg 的标准输入写入字节。 |
| 9–10 | chromium 在运行时负责启动浏览器，Browser 仅用于 L43 的类型约束。 |
| 11–12 | 从 [bins.ts](../../../../packages/engine/src/tools/bins.ts.md) 取得模块加载时已选定的 FFmpeg 命令，以及稍后调用的浏览器查找函数。 |
| 13–14 | 从 [project.ts](../../../../packages/engine/src/tools/project.ts.md) 引入目录链接函数。源文件使用 .js 后缀，以匹配构建后的 ES 模块路径。 |
| 15 | 空行，分隔相邻内容，不参与执行或配置。 |
| 16–17 | 固定视口和截图大小，as const 在类型层面保留只读字面量。[舞台](../../../../packages/engine/src/runtime/stage.ts.md) L39、76 也写死了同样的尺寸。 |
| 18 | 空行，分隔相邻内容，不参与执行或配置。 |

## 调用约定与页面接口（L19–28）

```ts
export interface RenderProgress { frame: number; totalFrames: number; elapsedMs: number }
export interface RenderOptions { fps?: number; output?: string; onProgress?: (p: RenderProgress) => void }
export interface RenderSummary { outFile: string; duration: number; fps: number; totalFrames: number; bytes: number }

interface StageWindow { __ready?: Promise<number>; ENGINE?: { renderAt: (t: number) => void } }
```

| 行号 | 用法与作用 |
| ---: | --- |
| 19–20 | 定义回调负载。frame 是已提交的帧数，totalFrames 是计划数，elapsedMs 是本轮循环的墙钟耗时。 |
| 21–22 | 调用方可省略任意选项。onProgress 接收上一行的对象，调用方无需返回结果。 |
| 23–24 | 导出完成摘要，包括输出路径、场景秒数、实际采用的帧率、计划帧数和文件字节数。[CLI](../../../../apps/cli/src/cli.ts.md) L47 读取它。 |
| 25 | 空行，分隔相邻内容，不参与执行或配置。 |
| 26–27 | 只声明 Node 在页面里会访问的两个成员。两个问号表示可能缺失，类型声明不会在页面里创建对象。 |
| 28 | 空行，分隔相邻内容，不参与执行或配置。 |

## FFmpeg 参数顺序（L29–41）

```ts
function spawnEncoder(fps: number, outFile: string): ChildProcessByStdio<Writable, null, null> {
  const args = [
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), '-f', 'mp4', outFile,
  ];
  return spawn(FFMPEG, args, { stdio: ['pipe', 'inherit', 'inherit'] });
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 29–30 | 定义编码器工厂。泛型参数依次表示 stdin 可写，stdout 和 stderr 由父进程继承，子进程对象上无对应读取流。 |
| 31–32 | 按 FFmpeg 解析顺序组装参数数组，输入和输出可以分别使用 -c:v 与 -f。 |
| 33–34 | -y 允许覆盖同名文件，日志只留错误。image2pipe 从标准输入（-i -）读连续图片，-framerate 设输入帧率，mjpeg 按 JPEG 解码。 |
| 35–36 | 输出用 libx264 编 H.264，veryfast 选择编码速度预设，CRF 16 控制质量，yuv420p 指定像素格式，-r 指定输出帧率，强制 MP4 容器并写到 outFile。 |
| 37 | 结束参数数组，输出路径是最后一个参数。 |
| 38–39 | 直接传可执行文件与参数数组。首个 pipe 为 L50 留出输入管道，两个 inherit 让日志沿用终端。 |
| 40 | 结束编码器创建函数。返回子进程时，编码通常还没结束。 |
| 41 | 空行，分隔相邻内容，不参与执行或配置。 |

## 关闭与写入背压（L42–52）

```ts
const closeSafely = (browser: Browser) =>
  Promise.race([browser.close().catch(() => {}), new Promise<void>((r) => setTimeout(r, 3000))]);

async function writeFrame(ff: ChildProcessByStdio<Writable, null, null>, jpeg: Buffer, closed: Promise<number | null>) {
  if (!ff.stdin.write(jpeg)) await Promise.race([new Promise<void>((r) => ff.stdin.once('drain', r)), closed]);
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 42–43 | 定义关闭浏览器的辅助函数，返回下方生成的 Promise。 |
| 44–45 | 等待关闭或 3000 毫秒计时之一先完成。catch 忽略关闭失败，超时只结束等待，不会强制杀进程，计时器也没有显式取消。 |
| 46 | 空行，分隔相邻内容，不参与执行或配置。 |
| 47–48 | 把一帧 JPEG 缓冲区写给 ff。closed 由 L106 创建，表示子进程管道关闭后的退出码。 |
| 49–50 | write 返回 false 表示应暂停继续写入，这一帧已交给流。等待一次 drain 或进程关闭，避免持续积压或只等一个永远不会来的 drain。 |
| 51 | 结束异步写帧函数。 |
| 52 | 空行，分隔相邻内容，不参与执行或配置。 |

## 准备输入和输出（L53–72）

```ts
/** 打开项目里的 index.html，按时间顺序截图，再把这些图合成 1080p 的 MP4 视频。 */
export async function renderProject(projectDir: string, options: RenderOptions = {}): Promise<RenderSummary> {
  const absDir = path.resolve(projectDir);
  const entryHtml = path.join(absDir, 'index.html');
  if (!fs.existsSync(entryHtml)) throw new Error(`Missing index.html in ${absDir}`);

  linkEngine(absDir);
  const fps = Math.max(1, Number(options.fps) || 30);
  const outDir = path.join(absDir, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, options.output || 'video.mp4');
```

| 行号 | 用法与作用 |
| ---: | --- |
| 53 | 注释描述最终效果。1080p 取决于 L17 和 L102，H.264 取决于 L36。 |
| 54 | 导出异步主函数，默认空选项，返回 Promise<RenderSummary>，调用方要等待或处理失败。 |
| 55–56 | 以 Node 当前工作目录为基准，把输入目录转为绝对路径。 |
| 57–58 | 拼接固定入口名 [index.html](../../../../examples/hello-frame/index.html.md)，不扫描其他 HTML。 |
| 59–60 | 入口不存在时带上绝对目录报错，尚未修改项目。只检查存在性。 |
| 61 | 空行，分隔相邻内容，不参与执行或配置。 |
| 62–63 | 建立 engine 链接，这会删除已有同名路径，见 [project.ts](../../../../packages/engine/src/tools/project.ts.md) L18–24。 |
| 64–65 | 先转为数字，0 或 NaN 等假值回退到 30，再把下限设为 1。与 CLI 的有限正数校验不同。 |
| 66–67 | 选定项目下的 out 目录。 |
| 68–69 | 递归创建缺失目录，已存在则复用。 |
| 70–71 | 默认使用 video.mp4。CLI 通常传入 hello-frame.mp4。join 会规范化 ..，未限制最终路径必须在 out 内，也不创建额外子目录。 |
| 72 | 空行，分隔相邻内容，不参与执行或配置。 |

## 打开页面并读取时长（L73–96）

```ts
  const executablePath = findChrome();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    args: [`--window-size=${STAGE.width},${STAGE.height}`, '--disable-gpu-vsync', '--force-color-profile=srgb'],
  });

  try {
    const page = await browser.newPage({ viewport: STAGE, deviceScaleFactor: 1 });
    page.on('pageerror', (err) => console.error('[pageerror]', err.message));
    await page.goto(`file://${entryHtml}`, { timeout: 60_000 });

    const duration = Number(await page.evaluate(() => (globalThis as StageWindow).__ready));
    if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Invalid scene duration: ${duration}`);
```

| 行号 | 用法与作用 |
| ---: | --- |
| 73–74 | 查找本机浏览器，优先级见 [bins.ts](../../../../packages/engine/src/tools/bins.ts.md) L60。 |
| 75–76 | 异步启动 Chromium，失败时还未进入 L84 的 try。 |
| 77–78 | 条件展开对象，有路径就传 executablePath，否则由 Playwright 在默认位置找浏览器。 |
| 79–80 | 请求与 STAGE 相同的窗口尺寸、关闭 GPU 垂直同步并强制 sRGB。网页视口另在 L86 设置。 |
| 81 | 完成启动并取得 browser 对象。 |
| 82 | 空行，分隔相邻内容，不参与执行或配置。 |
| 83–84 | 进入受 finally 保护的区域，正常返回和异常路径都会执行 L138。 |
| 85–86 | 新建页面，视口是 1920 × 1080 CSS 像素，缩放比 1 对应同尺寸的设备像素。 |
| 87–88 | 记录页面未捕获的异常，监听器本身不会主动中止循环。 |
| 89–90 | 用拼接的 file URL 打开项目入口，导航超时 60000 毫秒。特殊路径字符没有单独转义。 |
| 91 | 空行，分隔相邻内容，不参与执行或配置。 |
| 92–93 | 回调在页面中读取 [stage.ts](../../../../packages/engine/src/runtime/stage.ts.md) L180 的 __ready。Playwright 等它兑现后把结果带回 Node 转为数字。若字段缺失则得到 NaN。 |
| 94–95 | 只允许有限正时长。L90 的导航超时不等于给尚未兑现的 __ready 设置超时。 |
| 96 | 空行，分隔相邻内容，不参与执行或配置。 |

## 设置截图与编码（L97–109）

```ts
    const cdp = await page.context().newCDPSession(page);
    const totalFrames = Math.max(1, Math.round(duration * fps));
    const clip = { x: 0, y: 0, width: STAGE.width, height: STAGE.height, scale: 1 };
    const ff = spawnEncoder(fps, outFile);
    const closed = new Promise<number | null>((resolve) => ff.on('close', resolve));
    ff.stdin.on('error', () => {});
```

| 行号 | 用法与作用 |
| ---: | --- |
| 97–98 | 建立此页的 Chrome DevTools Protocol 会话，供 L117 发送截图指令。 |
| 99–100 | 计划帧数是秒数乘帧率后四舍五入，至少一帧。乘积不是整数时成片时长可能与声明值略有差异。 |
| 101–102 | 从 (0,0) 起截取整个舞台，截图不额外缩放。 |
| 103–104 | 调用 L30，整次渲染共用一个 FFmpeg 子进程。 |
| 105–106 | 将 close 事件转为可多次等待的 Promise，正常退出得到数字，信号终止可能得到 null。 |
| 107–108 | 忽略输入流错误，避免断管引发未处理的流异常。没有监听子进程自身的 error 事件。 |
| 109 | 空行，分隔相邻内容，不参与执行或配置。 |

## 串行绘制每一帧（L110–126）

```ts
    const startedAt = Date.now();
    for (let frame = 0; frame < totalFrames && ff.exitCode === null; frame++) {
      await page.evaluate((t: number) => (globalThis as StageWindow).ENGINE?.renderAt(t), frame / fps);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true, clip });
      await writeFrame(ff, Buffer.from(data, 'base64'), closed);
      if ((frame + 1) % fps === 0 || frame + 1 === totalFrames) {
        options.onProgress?.({ frame: frame + 1, totalFrames, elapsedMs: Date.now() - startedAt });
      }
    }
```

| 行号 | 用法与作用 |
| ---: | --- |
| 110–111 | 记录循环起点，浏览器启动和页面加载时间不计入进度。 |
| 112–113 | 索引从 0 起。尚有计划帧且没有观察到数字退出码时继续，末尾自增。信号终止时 exitCode 也可能是 null。 |
| 114–115 | 传入 frame / fps 秒，等待页面的 ENGINE.renderAt 完成。若 ENGINE 缺失，可选链会跳过调用，后续仍可能截到旧画面。 |
| 116–117 | 请求 Page.captureScreenshot，选择 JPEG、质量 92、偏向速度和 L102 的区域，解构取出 Base64 字符串 data。 |
| 118–119 | 将文本还原为 Buffer，按 L50 的背压规则交给 FFmpeg，无需为每张图创建临时文件。 |
| 120–121 | 已提交帧数等于索引加一。整数帧率下每满一秒或到末帧报告一次，小数帧率取余不一定每秒触发。 |
| 122–123 | 仅当回调存在才发送进度。elapsedMs 是此刻与 L111 的时间差，包括截图和排队耗时。 |
| 124 | 结束进度分支。 |
| 125 | 本轮结束，回到 L113 判断。 |
| 126 | 空行，分隔相邻内容，不参与执行或配置。 |

## 完成编码并释放浏览器（L127–140）

```ts
    ff.stdin.end();
    const exitCode = await closed;
    if (exitCode !== 0) throw new Error(`ffmpeg exited with code ${exitCode}`);
    return { outFile, duration, fps, totalFrames, bytes: fs.statSync(outFile).size };
  } finally {
    await closeSafely(browser);
  }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 127–128 | 结束输入，通知 FFmpeg 写完缓存和 MP4 尾部。 |
| 129–130 | 等待 L106 注册的 close 事件，最后一帧提交时文件可能还没写完。 |
| 131–132 | 仅接受退出码 0，其他数字或 null 都会抛错。 |
| 133–134 | 查询成片字节数，组装摘要。totalFrames 仍为计划数，没有重新统计视频帧。返回前还会执行 finally。 |
| 135–136 | 无论正常返回还是 try 内抛错都进入此处。 |
| 137–138 | 等待 L43 的关闭逻辑。仅处理浏览器，若循环中途抛错，没有单独关闭编码器或清理半成品。 |
| 139 | 结束 finally，恢复原先的返回或抛错流程。 |
| 140 | 结束 renderProject。 |

## 跟踪第 31 张图片

在 30 fps 下，第 31 张的索引是 30。L115 传给舞台 `30 / 30 = 1` 秒。舞台先把进度条设为 `33.33%`，再由 L117 截取这张图，L119 写入管道。此时已提交 31 张，L121 的余数为 1，所以终端暂时没有新进度。到第 60 张才会再次报告。
