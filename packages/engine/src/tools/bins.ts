// 这个文件帮 render.ts 找到两个程序，FFmpeg 负责编码，浏览器负责画图。
import { spawnSync } from 'node:child_process';
// 浏览器先查文件是否存在，等 render.ts 真正打开它时才知道能不能用。
import fs from 'node:fs';
// 项目用 import 加载模块。借助 createRequire，可以等需要时再尝试读取 ffmpeg-static。
import { createRequire } from 'node:module'
// Chrome 可能只装在当前用户的个人目录里。
import os from 'node:os';
// 不同系统的路径写法有差异，交给 path 拼接。
import path from 'node:path';

// 从引擎所在的文件夹开始找包，避免换个目录运行命令就找不到它。
const require = createRequire(import.meta.url);

// 试跑 FFmpeg。既可以给完整路径，也可以只给命令名 ffmpeg。
function canRunFfmpeg(binary: string): boolean {
  // 限时 5 秒查看版本。能正常运行不代表它一定支持 H.264 编码。
  return spawnSync(binary, ['-version'], { stdio: 'ignore', timeout: 5000 }).status === 0;
}

/** 先看用户指定的路径，再试项目安装的 FFmpeg，最后试系统里的 ffmpeg 命令。 */
export function findFfmpeg(): string {
  // 用户指定了地址就直接采用。地址写错时，程序不会自动改用其他位置。
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  // 尝试读取项目里的 FFmpeg。即使这一步出错，后面还有别的地方可以找。
  try {
    // 先把结果记为 unknown，确认拿到的是路径后再交给系统运行。
    const bundled: unknown = require('ffmpeg-static');
    // 项目默认跳过二进制下载，装了这个包也可能没有可运行的 FFmpeg。
    if (typeof bundled === 'string' && canRunFfmpeg(bundled)) return bundled;
  // 如果上面出错，就继续试系统里的 ffmpeg 命令。
  } catch { /* 没装也没关系 */ }
  // 最后试试直接输入 ffmpeg，系统会沿着 PATH 列出的文件夹查找。
  if (canRunFfmpeg('ffmpeg')) return 'ffmpeg';
  // 三种办法都没找到就报错。这时命令行的 main 还没开始运行。
  throw new Error('FFmpeg not found. Install ffmpeg (e.g. brew install ffmpeg) or set FFMPEG_PATH.');
}

// 命令行加载引擎时就会执行这一步，因此找不到 FFmpeg 可能比参数报错更早。
export const FFMPEG = findFfmpeg();

// 步骤 02｜启动浏览器前，先按当前操作系统选一份查找清单。
const CHROME_PATHS: Record<string, string[]> = {
  // macOS 上要找到应用文件夹里面真正可以启动的程序。
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
  // Linux 上只查下面这些目录。装在别处时可以用 CHROME_PATH 告诉程序。
  linux: ['/usr/local/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
  // Node 在 64 位 Windows 上也会用 win32 这个名字。
  win32: [
    // 先去 Windows 安装公共软件的目录找，通常是 C 盘的 Program Files。
    path.join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'Google/Chrome/Application/chrome.exe'),
    // 再去当前用户的 AppData 目录找，Chrome 也可能只装在这个账号下。
    path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
  ],
};

/** 找到浏览器就返回路径。找不到时，Playwright 会尝试自己的默认位置，那里也得有可用的浏览器。 */
export function findChrome(): string | undefined {
  // 用户指定的位置优先。没有指定时，按上面的顺序找，找到第一个就停。
  return process.env.CHROME_PATH || (CHROME_PATHS[process.platform] ?? []).find((p) => fs.existsSync(p));
}
