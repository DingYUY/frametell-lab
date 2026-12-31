// 步骤 02｜给示例网页一条能找到 stage.js 的路径，省去手动复制脚本的步骤。
import fs from 'node:fs';
// 项目的位置由命令行决定，引擎的位置由当前脚本决定。
import path from 'node:path';
// 把 file 开头的网址转成文件路径，顺便处理空格和 Windows 盘符。
import { fileURLToPath } from 'node:url';

// 从 dist/tools 往上走两层就到 packages/engine，这里才是链接要指向的目录。
export const ENGINE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** 给视频项目建一个通往引擎目录的链接，这样多个项目可以共用一份引擎。 */
export function linkEngine(projectDir: string): string {
  // 网页会加载 engine/dist/runtime/stage.js，所以项目里的链接要叫 engine。
  const linkPath = path.join(path.resolve(projectDir), 'engine');
  // 第一次运行时通常没有旧链接，找不到也可以继续往下创建。
  try {
    // 即使原来的引擎目录已经搬走，也能用 lstat 找到留下的旧链接。
    fs.lstatSync(linkPath);
    // 注意！这里会删除整个 engine 路径。如果它是普通文件夹，里面的文件也会被删除。
    fs.rmSync(linkPath, { recursive: true, force: true });
  // 这里也会忽略没有删除权限之类的错误。旧链接没删掉，下一步可能会重名。
  } catch { /* 还没有引擎链接 */ }
  // 把项目里的 engine 指向引擎目录。Windows 用 junction，其他系统用目录软链接。
  fs.symlinkSync(ENGINE_DIR, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
  // 返回新链接的位置。下一步 index.html 会沿着这个链接加载舞台脚本。
  return linkPath;
}
