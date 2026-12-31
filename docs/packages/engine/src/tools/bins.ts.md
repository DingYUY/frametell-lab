# 查找 FFmpeg 和浏览器

[总览与流程图](../../../../README.md) · [查看原文件](../../../../../packages/engine/src/tools/bins.ts) · `packages/engine/src/tools/bins.ts` · 61 行

> 表中行号对应当前源文件，新增的行前注释与代码合并说明。下方摘录省略这些注释。

## 文件作用

为 [render.ts](../../../../packages/engine/src/tools/render.ts.md) 定位两个外部程序。FFmpeg 用来编码图片，Chrome 或 Chromium 用来绘制网页。文件里有两种查找时机，理解它们有助于判断报错发生在哪一步。

## 函数与回调

| 定义位置 | 输入和返回值 | 触发时机与处理规则 |
| --- | --- | --- |
| `canRunFfmpeg(binary)` L16–19 | 命令名或文件路径 → 布尔值 | `findFfmpeg` 用它同步试跑 `-version`，最多等待设定的 5 秒。仅退出状态为 0 才通过，未检查是否支持 libx264。 |
| `findFfmpeg()` L22–37 | 无显式参数 → 可执行路径或命令名 | L40 在模块加载时调用，依次考虑环境变量、依赖包和系统命令。非空环境变量直接返回，后两项要通过试跑。均不可用时抛错。 |
| `findChrome()` L58–61 | 读取环境变量和平台名 → 路径或 `undefined` | 渲染器 L74 在每次启动浏览器前调用。无匹配时省略 `executablePath`，默认浏览器仍需可用。 |
| `find` 的判断函数 L60 | 候选路径 `p` → 是否存在 | 按数组顺序检查路径，第一次返回 true 就停止。它不启动浏览器。 |

`FFMPEG` 是 L40 保存的查找结果。同一进程中再次调用 `renderProject` 会复用该结果，却会重新执行 `findChrome()`。

## 模块和 require 的来源（L1–14）

```ts
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module'
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 引入同步启动子进程的函数，在探测完成前阻塞当前线程。 |
| 3–4 | 使用文件系统模块检查候选浏览器路径是否存在。 |
| 5–6 | ES 模块中用 createRequire 创建一个按指定位置解析依赖的 require。 |
| 7–8 | 用 os.homedir() 获取当前用户主目录，补充 Windows 用户级安装路径。 |
| 9–10 | 用 path.join 按当前系统的路径规则拼接目录。 |
| 11 | 空行，分隔相邻内容，不参与执行或配置。 |
| 12–13 | 以 bins.js 自身的模块 URL 为起点解析 ffmpeg-static，避免依赖调用者的工作目录。 |
| 14 | 空行，分隔相邻内容，不参与执行或配置。 |

## FFmpeg 的三种来源（L15–41）

```ts
function canRunFfmpeg(binary: string): boolean {
  return spawnSync(binary, ['-version'], { stdio: 'ignore', timeout: 5000 }).status === 0;
}

/** 先看用户指定的路径，再试项目安装的 FFmpeg，最后试系统里的 ffmpeg 命令。 */
export function findFfmpeg(): string {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  try {
    const bundled: unknown = require('ffmpeg-static');
    if (typeof bundled === 'string' && canRunFfmpeg(bundled)) return bundled;
  } catch { /* 没装也没关系 */ }
  if (canRunFfmpeg('ffmpeg')) return 'ffmpeg';
  throw new Error('FFmpeg not found. Install ffmpeg (e.g. brew install ffmpeg) or set FFMPEG_PATH.');
}

export const FFMPEG = findFfmpeg();
```

| 行号 | 用法与作用 |
| ---: | --- |
| 15–16 | 定义布尔探测函数，参数可以是具体路径或 PATH 中的命令名。 |
| 17–18 | 用 -version 试运行，忽略输入输出，超时设置为 5000 毫秒。只有退出状态严格为 0 才通过，未启动或被终止时不通过。 |
| 19 | 结束探测函数。 |
| 20 | 空行，分隔相邻内容，不参与执行或配置。 |
| 21 | 注释给出三层优先级，下面每个 return 都会短路后续探测。 |
| 22 | 导出查找函数，成功时返回可传给 spawn 的字符串，失败则抛错。 |
| 23–24 | 只要 FFMPEG_PATH 非空就原样返回。这里不验证存在性，设错时不会自动回退。 |
| 25–26 | 开始尝试本地依赖，允许加载失败后继续搜索。 |
| 27–28 | 用 L13 的 require 读取包导出。先标为 unknown，避免直接把未知值当路径。 |
| 29–30 | 只有字符串且能运行 -version 时才选它。[工作区配置](../../../../pnpm-workspace.yaml.md) L13 禁用该包安装构建脚本，包已安装也可能缺二进制文件。 |
| 31–32 | 忽略此 try 内的异常，转到系统命令。捕获范围也包含其他加载异常。 |
| 33–34 | 按系统 PATH 试跑 ffmpeg。成功后返回命令名，真正编码时由系统再次查找。 |
| 35–36 | 三个来源均未找到时抛错。若在 L40 发生，[CLI](../../../../apps/cli/src/cli.ts.md) 的 main().catch 尚未注册。 |
| 37 | 结束查找函数。 |
| 38 | 空行，分隔相邻内容，不参与执行或配置。 |
| 39–40 | 在模块顶层执行一次搜索并导出结果，后续 renderProject 调用复用该值。 |
| 41 | 空行，分隔相邻内容，不参与执行或配置。 |

## 按系统选择浏览器（L42–61）

```ts
const CHROME_PATHS: Record<string, string[]> = {
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
  linux: ['/usr/local/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
  win32: [
    path.join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'Google/Chrome/Application/chrome.exe'),
    path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
  ],
};

/** 找到浏览器就返回路径。找不到时，Playwright 会尝试自己的默认位置，那里也得有可用的浏览器。 */
export function findChrome(): string | undefined {
  return process.env.CHROME_PATH || (CHROME_PATHS[process.platform] ?? []).find((p) => fs.existsSync(p));
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 42–43 | 建立平台名到候选路径数组的映射，键使用 process.platform 的值。 |
| 44–45 | macOS 优先查找 Google Chrome 应用包内的可执行文件，其次是 Chromium。 |
| 46–47 | Linux 按列出的四个位置依次查找，遇到第一个存在的路径就停止。 |
| 48–49 | 开始 Windows 候选列表，64 位 Windows 的平台键同样使用 win32。 |
| 50–51 | 优先用 PROGRAMFILES，缺失时使用 C 盘默认安装目录，再拼出 Chrome 路径。 |
| 52–53 | 补查当前用户 AppData 下的 Chrome 安装位置。 |
| 54 | 结束 Windows 列表。 |
| 55 | 结束平台表，未列出的平台由 L60 处理。 |
| 56 | 空行，分隔相邻内容，不参与执行或配置。 |
| 57 | 描述未匹配时交给 Playwright 的意图。实际仍需环境中存在可用的默认浏览器。 |
| 58 | 导出函数，返回路径或 undefined，供 render.ts 选择是否传 executablePath。 |
| 59–60 | 非空 CHROME_PATH 直接胜出，否则取当前平台的候选数组，缺失时用空数组。find 仅检查存在性，不试启动，也不扫描系统 PATH。 |
| 61 | 结束浏览器查找。 |
