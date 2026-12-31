// 这个文件负责画面。第一次读可以先找 boot，再看 renderAt 怎样按秒数改变画面。
export interface StageSize {
  // readonly 表示这里只能读取宽度。要改画框的实际宽度，还得改下面的 CSS。
  readonly width: number;
  // 高度要和截图一样，否则画面底部可能被切掉，或者多出一块空白。
  readonly height: number;
}

// scene.js 负责提供下面四项内容，浏览器不会自动检查它们是否齐全。
export interface SceneConfig {
  // 左上角的小标签只在创建卡片时填一次。
  badge: string;
  // 这里的标题会出现在视频画面里，浏览器标签页的标题要去 index.html 改。
  title: string;
  // 副标题可以比主标题晚一点出现。
  subtitle: string;
  // 时长有两个用途，Node 用它决定截几张图，网页用它算进度。
  duration: number;
}

// 网页和 Node 怎么配合？网页先报出时长，Node 再逐次告诉网页要画第几秒。
interface StageWindow {
  // 问号表示场景可以不填。如果没有 SCENE，程序会用下面的默认内容。
  SCENE?: SceneConfig;
  // 能找到 ENGINE 时，网页可能还没画好。等 __ready 完成再截图。
  ENGINE?: {
    // 这里可以查看舞台大小。改了这里的尺寸，Node 的截图范围不会自动跟着变。
    readonly stage: StageSize;
    // readonly 限制的是替换整个场景，里面的标题等内容仍然可以改。
    readonly scene: SceneConfig;
    // 例如调用 renderAt(1)，画面会直接跳到第 1 秒。
    renderAt: (t: number) => void;
  }
  // 第一次画好页面后，Node 从这里读到视频一共要播放几秒。
  __ready?: Promise<number>;
}

// 要改成别的分辨率，记得一起改下面的 #frame 和 render.ts 里的截图尺寸。
const STAGE: StageSize = { width: 1920, height: 1080 };
// 没提供 SCENE 时整套使用下方内容。只漏填一项时，不会单独补上。
const DEFAULT_SCENE: SceneConfig = {
  // 如果看到这个默认标签，可以检查 scene.js 有没有先加载。
  badge: 'PA-01 · 1080p',
  // 示例和默认场景用了相同的大标题，只看标题分不出加载的是哪一套。
  title: 'Hello, Frametell Engine',
  // 示例的副标题是中文，看到这里的英文说明用的是默认文案。
  subtitle: 'Deterministic frame-by-frame rendering',
  // 默认播放 3 秒，按每秒 30 帧计算就要画 90 张图。
  duration: 3
}

// 让进度停在 0 到 1 之间。比如副标题还没出场，算出负数就按 0 处理。
const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
// 让动作先快后慢。时间过半时，卡片已走完 87.5% 的路程。
const easeOut = (x: number): number => 1 - Math.pow(1 - clamp(x), 3);

// 把查找和报错放在一起。比如找不到标题，就能立刻知道缺了 #title。
function q<T extends Element>(root: ParentNode, sel: string): T {
  // 只在指定的范围内找第一个匹配项。比如在卡片里找标题，可以传入 #title。
  const el = root.querySelector<T>(sel);
  // 如果模板里漏写了某个元素，报错会告诉你具体缺了哪一个。
  if (!el) throw new Error(`Missing stage element: ${sel}`);
  // 能走到这里就说明找到了，接下来可以改它的文字或样式。
  return el;
}

// 第一次画图才搭页面。这里先定样式，再放入文字，最后记住以后要改的元素。
function mountStage(scene: SceneConfig) {
  // 把样式直接放进网页，示例就不用单独加载 CSS 文件了。
  const style = document.createElement('style');
  // 下面的 CSS 分别控制背景、卡片和进度条。想换画面配色，可以从这里改。
  style.textContent = [
    // 去掉网页四周默认的空白，隐藏滚动条，避免把它们截进视频。
    'html,body{margin:0;overflow:hidden;background:#1C1917}',
    // 画框大小要和 render.ts 的截图范围一致，背景左上方偏亮，四周偏暗。
    '#frame{width:1920px;height:1080px;position:relative;overflow:hidden;color:#292524;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:radial-gradient(1200px 760px at 32% 28%,#FBF7EE,#F3EBDC 70%,#EAE0CE)}',
    // 每隔 40 像素画一个小圆点。即使卡片在移动，背景的圆点也留在原地。
    '.grid{position:absolute;inset:0;background-image:radial-gradient(rgba(120,100,80,.14) 1.4px,transparent 1.6px);background-size:40px 40px}',
    // 卡片上下留 210 像素，左右留 160 像素。标签、标题和进度分成三行。
    '#card{position:absolute;inset:210px 160px;border-radius:28px;background:rgba(255,253,248,.9);border:2px solid rgba(68,64,60,.12);box-shadow:0 24px 60px rgba(28,25,23,.08);padding:88px 96px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between}',
    // 让同一行的内容分别靠左、靠右。比如左边放标签，右边放时间。
    '.row,.meta{display:flex;align-items:center;justify-content:space-between}',
    // 标签左右留出空白，再把两头变圆，文字越长，标签也越宽。
    '#badge{padding:10px 22px;border-radius:999px;background:#F5E6D3;color:#9A5B25;font-size:26px;font-weight:600}',
    // 每个数字尽量占同样的宽度，这样时钟更新时文字就不容易左右晃动。
    '.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#78716C;font-size:24px}',
    // 分别设置时钟、标题和副标题的字号，在标题下方留 24 像素空白。
    '#clock{font-size:28px} h1{margin:0 0 24px;font-size:84px;line-height:1.15;color:#1C1917} p{margin:0;font-size:38px;line-height:1.5;color:#57534E}',
    // 进度条的底槽高 18 像素，两端是圆角，超出圆角的部分会被隐藏。
    '.track{height:18px;margin-top:14px;border-radius:999px;background:#E7E0D3;overflow:hidden}',
    // 彩色进度条一开始没有长度，之后由 renderAt 决定它要填满多少。
    '#bar{height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#D4A574,#B45309)}',
  // 用空字符串拼接。省略引号里的空字符串会让 join 在样式之间加逗号。
  ].join('');
  // 先把样式放进网页，保证第一次截图时就能看到正确的布局。
  document.head.appendChild(style);

  // 搭画框时先在网页外准备好内容，再一起放进正文。
  const frame = document.createElement('div');
  // 取名 frame，让这个元素用上前面 #frame 定义的大小和背景。
  frame.id = 'frame';
  // 卡片从上到下分三部分，顶部放标签和时钟，中间放文案，底部放进度条。
  frame.innerHTML = `<div class="grid"></div><div id="card"><div class="row"><span id="badge"></span><span id="clock" class="mono">0.00s</span></div><div><h1 id="title"></h1><p id="subtitle"></p></div><div><div class="meta mono"><span>TIMELINE PROGRESS</span><span id="pct">0%</span></div><div class="track"><div id="bar"></div></div></div></div>`
  // 把画框放进网页正文，所以调用这个函数之前必须先有 body。
  document.body.appendChild(frame);

  // 这里开始填 scene.js 提供的文字。标签在整段视频里都不变。
  q<HTMLElement>(frame, '#badge').textContent = scene.badge;
  // 先找到大标题并记住它，后面既要填文字，也要调整它的透明度。
  const title = q<HTMLElement>(frame, '#title');
  // 单独记住副标题，这样就能让它晚一点出现，移动的距离也可以不同。
  const subtitle = q<HTMLElement>(frame, '#subtitle');
  // 按原样显示标题文字。即使写了 <b>，也会显示这几个字符。
  title.textContent = scene.title;
  // 提前填好副标题，让它先占好位置，出现时就不会挤动其他内容。
  subtitle.textContent = scene.subtitle;

  // 把每帧要改的六个元素交给 ui 保存，下次画图就不用重新找了。
  return {
    // 移动或缩放整张卡片时，里面的文字和进度条也会跟着动。
    card: q<HTMLElement>(frame, '#card'),
    // 大标题还能单独变淡，所以它刚出现时会比卡片的其他部分更淡。
    title,
    // 副标题会跟着卡片一起动，还会在卡片里面再往上移一点。
    subtitle,
    // 时钟显示视频播到了第几秒，和电脑花了多久生成视频无关。
    clock: q<HTMLElement>(frame, '#clock'),
    // 百分比只显示整数，比如进度条已经走到 33.33%，这里显示 33%。
    pct: q<HTMLElement>(frame, '#pct'),
    // 只改变里面那段彩色条的长度，外面的底槽始终一样长。
    bar: q<HTMLElement>(frame, '#bar')
  }
}

// 步骤 03｜浏览器加载舞台后，先选好场景，再告诉 Node 怎样控制画面。
function boot(): void {
  // 这里让 TypeScript 认识网页上的 SCENE 等名字，真正的数据由脚本提供。
  const win = globalThis as unknown as StageWindow;
  // 优先读 scene.js 里的内容。只有 SCENE 是 null 或 undefined 时，才用默认场景。
  const scene: SceneConfig = win.SCENE ?? DEFAULT_SCENE;
  // refs 用来记住画面元素。第一次画图之前，还没有元素可用。
  let refs: ReturnType<typeof mountStage> | null = null;
  // 第一次调用 ui 才搭页面，之后只更新原来的元素。
  const ui = () => (refs ??= mountStage(scene));

  // 步骤 06｜根据秒数 t 算这一帧的样子。可以直接跳到第 1 秒，无需先播放前 30 张图。
  const renderAt = (t: number):void => {
    // 第一次调用 ui 会把画框放到网页里，这时必须已经有 body。
    const el = ui();
    // 这里算进度时最少按 1 秒算，所以半秒的视频结束时进度条还不到一半。
    const duration = Math.max(0, 1, Number(scene.duration) || 3);
    // 进度条匀速前进。示例共 3 秒，第 1 秒时刚好走了三分之一。
    const progress = clamp(t / duration);
    // 卡片和标题一起由快到慢地出现，0.65 秒后停在最终位置。
    const intro = easeOut(t / 0.65);
    // 副标题晚 0.25 秒开始，再用 0.6 秒出现，合起来到 0.85 秒结束。
    const subIntro = easeOut((t - 0.25) / 0.6);

    // 把算好的数值用到画面上。透明度 0 表示看不见，所以第一帧只有背景和圆点。
    el.card.style.opacity = intro.toFixed(3);
    // 卡片一开始偏下 32 像素，大小是原来的 97%，然后一边上移一边放大到原来的尺寸。
    el.card.style.transform = `translateY(${((1 - intro) * 32).toFixed(1)}px) scale(${(0.97 + 0.03 * intro).toFixed(4)})`;
    // 标题和卡片的透明度会相乘，两者都是 0.5 时，标题只显示到 0.25。
    el.title.style.opacity = intro.toFixed(3);
    // 副标题用自己的进度控制透明度，这样它就能比大标题晚一点出现。
    el.subtitle.style.opacity = subIntro.toFixed(3);
    // 除了跟着卡片移动，副标题自己还会从下方 18 像素处向上滑到原位。
    el.subtitle.style.transform = `translateY(${((1 - subIntro) * 18).toFixed(1)}px)`;
    // 第 1 秒时把色条宽度设为 33.33%，上面的文字则只显示 33%。
    el.bar.style.width = `${(progress * 100).toFixed(2)}%`;
    // 示例最后一张的编号是 89，进度 89 ÷ 90 约等于 98.89%，取整后显示 99%。
    el.pct.textContent = `${Math.round(progress * 100)}%`;
    // 时钟显示当前时间和总时长，比如 1.00s / 3.00s。
    el.clock.textContent = `${t.toFixed(2)}s / ${duration.toFixed(2)}s`;
  }

  // 把 renderAt 放到 ENGINE 上，render.ts 就可以通过浏览器调用它了。
  win.ENGINE = { stage: STAGE, scene, renderAt };
  // 先让 Node 等一等，直到初始画面准备好，再告诉它视频时长。
  win.__ready = new Promise<number>((resolve) => {
    // 无论正文何时加载好，都会从 start 开始画第一张图。
    const start = () => {
      // 这次只准备页面。步骤 05 从第 0 秒开始循环时，浏览器才会保存截图。
      renderAt(0);
      // 把真实填写的时长传回 Node。这里允许半秒，不像进度条那样至少按 1 秒算。
      resolve(Number(scene.duration) || 3);
    }
    // 如果网页正文已经存在，现在就可以画第一张图。
    if (document.body) start()
    // 示例把脚本写在 head 里，这时还没有正文。等网页结构读完后，只调用一次 start。
    else document.addEventListener('DOMContentLoaded', start, { once: true });
  })
};

// 浏览器从这里启动舞台，回到上面的 boot 看它怎样选择场景。
boot();




























