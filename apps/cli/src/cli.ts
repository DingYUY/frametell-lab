// 命令行只负责收参数和显示结果。生成视频的步骤在 render.ts 的 renderProject 里。
import { renderProject } from '@frametell-lab/engine/tools/render.js';

// 从一组选项里取值。例如 --fps 30 会读出文字“30”。
function flagValue(args: string[], flag: string): string | undefined {
  // 如果写了两次 --fps，只看第一次。
  const index = args.indexOf(flag);
  // 只取选项后面紧挨的一个词。找不到就交给 main 用默认值，连写两个选项会读错。
  return index >= 0 ? args[index + 1] : undefined;
}

// 步骤 01｜从终端读入项目目录、每秒的图片数和保存文件名。
async function main(): Promise<void> {
  // 跳过 Node 和脚本名后，依次读出 render、项目目录和剩余选项。
  const [command, projectDir = 'examples/hello-frame', ...rest] = process.argv.slice(2);
  // 传入其他命令时，只显示正确写法，接下来不会打开浏览器。
  if (command !== 'render') {
    // 例如 render examples/hello-frame --fps 24，选项要放在目录后面。
    console.log('Usage: frametell render <project-dir> [--fps 30] [--out video.mp4]');
    // 只查看用法时返回 0，命令写错时返回 1，让调用它的脚本知道出了错。
    process.exit(command ? 1 : 0);
  }

  // 把“30”转成数字 30。fps 表示视频每秒播放多少张图。
  const fps = Number(flagValue(rest, '--fps') || 30);
  // 帧率必须是大于 0 的有限数字。比如输入 abc 或 0，报错时会显示原来的输入。
  if (!Number.isFinite(fps) || fps <= 0) throw new Error(`Invalid --fps value: ${flagValue(rest, '--fps')}`);
  // 省略 --out 时，命令行默认把视频命名为 hello-frame.mp4。
  const output = flagValue(rest, '--out') || 'hello-frame.mp4';

  // 这里先显示输入值。如果填 0.5，引擎稍后会把它调到最低值 1。
  console.log(`Rendering ${projectDir} at ${fps} fps...`);
  // 把任务交给步骤 02。等视频写完后，summary 才能拿到文件大小等信息。
  const summary = await renderProject(projectDir, {
    // 传 30 时，浏览器依次画出第 0 秒、1/30 秒、2/30 秒的画面。
    fps,
    // 只传文件名即可，引擎会把它放到项目的 out 文件夹里。
    output,
    // 引擎每次调用这个函数，终端就多一条进度。frame 从 1 开始数。
    onProgress: ({ frame, totalFrames, elapsedMs }) => {
      // 括号里是电脑花的时间。即使花了 10 秒才生成，3 秒的视频仍然只播放 3 秒。
      console.log(`  frame ${frame}/${totalFrames} (${(elapsedMs / 1000).toFixed(1)}s)`);
    },
  });

  // 步骤 09｜收到成片信息才打印 Done。进度显示 90/90 时，文件可能还在写。
  console.log(`Done: ${summary.outFile} (${summary.duration}s, ${summary.totalFrames} frames, ${(summary.bytes / 1024).toFixed(1)} KB)`);
}

// 从这里启动 main。运行中出错就打印原因，加载引擎时的错误发生得更早。
main().catch((err: unknown) => {
  // 有 message 就显示错误消息，其他值先转成文字再显示。
  console.error(err instanceof Error ? err.message : String(err));
  // 返回 1，让运行这条命令的脚本知道视频生成失败了。
  process.exit(1);
});
