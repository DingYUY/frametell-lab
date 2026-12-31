// 先读下面的 renderProject，它会启动 FFmpeg，把网页截图按顺序送过去。
import { spawn, type ChildProcessByStdio } from 'node:child_process';
// fs 只用来检查入口、准备文件夹和读取成片大小。截图不用逐张存到硬盘。
import fs from 'node:fs';
// 用 path 把项目目录和文件名拼成电脑能直接打开的路径。
import path from 'node:path';
// Writable 表示可以往里写数据，这里用它描述 FFmpeg 接收图片的通道。
import type { Writable } from 'node:stream';
// Node 通过 Playwright 控制浏览器，浏览器负责画出每一帧。
import { chromium, type Browser } from 'playwright-core';
// 加载这个文件时先找好 FFmpeg，准备打开网页时再找浏览器。
import { FFMPEG, findChrome } from './bins.js';
// 给项目建一个指向引擎的链接，这样每个示例都能用同一份舞台脚本。
import { linkEngine } from './project.js';

// 截图和网页都用 1920 × 1080。改分辨率时别漏掉 stage.ts 里的画框。
const STAGE = { width: 1920, height: 1080 } as const;

// 例如 30/90 表示送出了 30 张，还剩 60 张。elapsedMs 是已经用掉的毫秒数。
export interface RenderProgress { frame: number; totalFrames: number; elapsedMs: number }
// 调用者可以指定帧率和文件名，也可以传一个函数，方便引擎随时报告进度。
export interface RenderOptions { fps?: number; output?: string; onProgress?: (p: RenderProgress) => void }
// 完成后会返回视频路径、时长、帧率、计划帧数和实际文件大小。
export interface RenderSummary { outFile: string; duration: number; fps: number; totalFrames: number; bytes: number }

// 网页用 __ready 告诉 Node 视频有多长，Node 用 renderAt 告诉网页该画哪一刻。
interface StageWindow { __ready?: Promise<number>; ENGINE?: { renderAt: (t: number) => void } }

// 给一整段视频启动一个 FFmpeg。后面每次调用 writeFrame 都向它送一张图。
function spawnEncoder(fps: number, outFile: string): ChildProcessByStdio<Writable, null, null> {
  // 以 -i 为界，前面指定怎样读图，后面指定怎样保存视频。
  const args = [
    // -i 后的短横线表示直接接收程序送来的 JPEG。-y 会覆盖同名文件。
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    // 用 H.264 压缩画面并保存为 MP4。veryfast 偏重速度，CRF 越小通常画质越好。
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), '-f', 'mp4', outFile,
  ];
  // 图片通过 stdin 送进去，FFmpeg 的报错直接显示在终端。
  return spawn(FFMPEG, args, { stdio: ['pipe', 'inherit', 'inherit'] });
}

// 如果渲染已经出错，关闭浏览器时的错误不应盖住原来的报错。
const closeSafely = (browser: Browser) =>
  // 最多等 3 秒。超时后程序继续往下走，浏览器可能还没完全关闭。
  Promise.race([browser.close().catch(() => {}), new Promise<void>((r) => setTimeout(r, 3000))]);

// 步骤 08｜把图片排队交给 FFmpeg。队列太满时先等一等，再画下一张。
async function writeFrame(ff: ChildProcessByStdio<Writable, null, null>, jpeg: Buffer, closed: Promise<number | null>) {
  // false 表示这张已收下。等 drain 通知有空位，或等 FFmpeg 退出，不能重发这一张。
  if (!ff.stdin.write(jpeg)) await Promise.race([new Promise<void>((r) => ff.stdin.once('drain', r)), closed]);
}

/** 打开项目里的 index.html，按时间顺序截图，再把这些图合成 1080p 的 MP4 视频。 */
export async function renderProject(projectDir: string, options: RenderOptions = {}): Promise<RenderSummary> {
  // 步骤 02｜确定项目位置。相对目录从运行命令的文件夹开始算。
  const absDir = path.resolve(projectDir);
  // 浏览器从 index.html 打开项目，再根据它的位置找到场景和舞台脚本。
  const entryHtml = path.join(absDir, 'index.html');
  // 先确认项目里有入口文件，避免在选错目录时改动里面的内容。
  if (!fs.existsSync(entryHtml)) throw new Error(`Missing index.html in ${absDir}`);

  // 先给网页接上引擎。注意！同名的 engine 文件夹及其内容会被删除。
  linkEngine(absDir);
  // 直接调用时，没填帧率、填了 0 或无法转成数字都用 30，其余值最低按 1 处理。
  const fps = Math.max(1, Number(options.fps) || 30);
  // 把视频放在项目的 out 文件夹里，方便与网页和脚本分开存放。
  const outDir = path.join(absDir, 'out');
  // 第一次运行时建好文件夹，之后继续用原来的文件夹。
  fs.mkdirSync(outDir, { recursive: true });
  // CLI 默认传来 hello-frame.mp4。单独调用引擎且没给文件名时，才用 video.mp4。路径里的 .. 可跳出 out。
  const outFile = path.join(outDir, options.output || 'video.mp4');

  // 先看用户有没有通过 CHROME_PATH 指定浏览器，再去常见的安装目录找。
  const executablePath = findChrome();
  // 从第一帧到最后一帧都用同一个浏览器，不需要每次都重新打开。
  const browser = await chromium.launch({
    // 没找到浏览器路径时，让 Playwright 去它的默认位置找。
    ...(executablePath ? { executablePath } : {}),
    // 打开指定大小的窗口，关闭显卡的垂直同步，并让浏览器按 sRGB 标准显示颜色。
    args: [`--window-size=${STAGE.width},${STAGE.height}`, '--disable-gpu-vsync', '--force-color-profile=srgb'],
  });

  // 从这里起，即使打开页面或截图失败，也会到 finally 尝试关闭浏览器。
  try {
    // 让网页里的 1 个像素对应截图里的 1 个像素，避免截图被放大。
    const page = await browser.newPage({ viewport: STAGE, deviceScaleFactor: 1 });
    // 网页里的脚本出错时，把消息打印到终端。仅打印消息不会让程序自动停下。
    page.on('pageerror', (err) => console.error('[pageerror]', err.message));
    // 步骤 03｜让浏览器打开本地 index.html。60 秒只限制打开网页这一步。
    await page.goto(`file://${entryHtml}`, { timeout: 60_000 });

    // 等 stage.ts 画好初始画面，它会通过 __ready 把示例的 3 秒时长传回来。
    const duration = Number(await page.evaluate(() => (globalThis as StageWindow).__ready));
    // 如果读到的时长无效，就在开始截图前报错，否则没法算出需要多少张图。
    if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Invalid scene duration: ${duration}`);

    // 通过浏览器的调试接口 CDP 发截图命令，可以指定截哪一块、存成什么格式。
    const cdp = await page.context().newCDPSession(page);
    // 步骤 04｜计划截几张图？3 秒 × 30 帧/秒 = 90 张。有小数时四舍五入，至少截一张。
    const totalFrames = Math.max(1, Math.round(duration * fps));
    // 从页面左上角开始截取整个画面，保持原来的大小。
    const clip = { x: 0, y: 0, width: STAGE.width, height: STAGE.height, scale: 1 };
    // 等网页准备好再启动 FFmpeg，这样它不用在加载网页时空等。
    const ff = spawnEncoder(fps, outFile);
    // FFmpeg 退出时会发出 close 通知。写图和收尾时都能通过 closed 等到这个结果。
    const closed = new Promise<number | null>((resolve) => ff.on('close', resolve));
    // 如果 FFmpeg 提前关闭了接收图片的通道，这里会忽略写入错误。启动失败不归这里处理。
    ff.stdin.on('error', () => {});

    // 从开始画图时计时。终端显示的耗时不包括打开浏览器的时间。
    const startedAt = Date.now();
    // 步骤 05｜示例的 90 张图从 0 编到 89。FFmpeg 如果提前返回退出码，循环也会停止。
    for (let frame = 0; frame < totalFrames && ff.exitCode === null; frame++) {
      // 第 31 张的编号是 30。用 30 ÷ 30 得到 1 秒，把这个时间交给步骤 06 的 renderAt。
      await page.evaluate((t: number) => (globalThis as StageWindow).ENGINE?.renderAt(t), frame / fps);
      // 步骤 07｜网页画好后截一张 JPEG，浏览器会把图片转成一段 Base64 文本传回来。
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true, clip });
      // 把这段文字还原成图片数据，再交给步骤 08 的 writeFrame，保证图片顺序不乱。
      await writeFrame(ff, Buffer.from(data, 'base64'), closed);
      // 比如每秒 30 帧，就在第 30、60、90 张报告进度。最后剩下不足 30 张也会报告。
      if ((frame + 1) % fps === 0 || frame + 1 === totalFrames) {
        // 第 31 张的编号是 30，所以报告张数时要加 1。
        options.onProgress?.({ frame: frame + 1, totalFrames, elapsedMs: Date.now() - startedAt });
      }
    }

    // 步骤 09｜告诉 FFmpeg 后面没有图片了，让它把剩余内容写进 MP4。
    ff.stdin.end();
    // 即使终端已经显示 90/90，也要等 FFmpeg 退出才知道文件是否写完。
    const exitCode = await closed;
    // 只有退出码 0 表示正常完成。其他退出码或进程被中途终止都按失败处理。
    if (exitCode !== 0) throw new Error(`ffmpeg exited with code ${exitCode}`);
    // 把结果交回 cli.ts。大小取自磁盘，帧数沿用计划值，没有另行检查成片。
    return { outFile, duration, fps, totalFrames, bytes: fs.statSync(outFile).size };
  // 无论上面顺利完成还是中途报错，都会走到这里。
  } finally {
    // 这里仅关闭浏览器。如果截图中途报错，FFmpeg 需要另外处理。
    await closeSafely(browser);
  }
}
