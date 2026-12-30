# 浏览器舞台与时间轴

[总览与流程图](../../../../README.md) · [查看原文件](../../../../../packages/engine/src/runtime/stage.ts) · `packages/engine/src/runtime/stage.ts` · 139 行

## 文件作用

这份代码在浏览器里运行。它读取 [场景数据](../../../../examples/hello-frame/scene.js.md)，创建一套可反复更新的页面元素，并让 [Node 渲染器](../../../../packages/engine/src/tools/render.ts.md) 指定当前时间。页面通过 `__ready` 返回场景时长，通过 `ENGINE.renderAt(t)` 接受绘制指令。截图和编码由页面外的渲染器负责。

## 函数与回调

### 启动与页面挂载

| 定义位置 | 谁触发 | 输入、功能与结果 |
| --- | --- | --- |
| `boot()` L77–109 | 脚本末尾 L111 | 选择场景，创建能访问该场景的内部函数，向页面全局对象写入 `ENGINE` 和 `__ready`。函数本身返回 `void`，就绪结果由 Promise 传出。 |
| `__ready` 的 Promise 执行器 L101–108 | 构造 Promise 时立即执行 | 接收 `resolve`。若 body 已存在就调用 `start`，否则将它注册为一次性 DOMContentLoaded 监听器。 |
| `start()` L102–105 | 上述执行器或 DOMContentLoaded 事件 | 调用 `renderAt(0)` 创建初始画面，随后用秒数兑现 Promise，供渲染器 L55 等待。初始化这次绘制不会写入视频。 |
| `ui()` L81 | 每次 `renderAt` 开始时 | 从外层作用域读取 `refs`。首次调用时用 `mountStage(scene)` 创建并保存节点引用，以后返回同一组引用。 |
| `mountStage(scene)` L40–75 | `ui` 首次缺少引用时 | 以 `SceneConfig` 为输入，插入样式和画框，写入固定文案，返回卡片、标题、副标题、时钟、百分比和色条六个节点。徽标只写一次，无需返回。 |
| `q<T>(root, sel)` L34–38 | `mountStage` L61–73 | 接受查询根节点和 CSS 选择器，返回匹配的首个元素。找不到时抛出带选择器的错误，方便对照 L58 的模板。 |

### 每帧的计算

| 定义位置 | 输入与输出 | 对画面的作用 |
| --- | --- | --- |
| `renderAt(t)` L83–98 | 场景时间，单位秒 → `void` | 由 `start` 或渲染器 L67 调用，计算线性进度与两个入场比例，直接改写元素样式和文字。L18 是类型声明，L100 将这里的实现公开给 Node 调用。 |
| `clamp(v, lo, hi)` L31 | 数值、可选上下限 → 限制后的数值 | 默认范围是 0 到 1。例如副标题尚未开始时，负的入场比例会被截到 0。L86 也用它限制进度条宽度。 |
| `easeOut(x)` L32 | 归一化时间 → 三次缓出的动画比例 | 先调用 `clamp`，再让变化速度从快到慢。输入 0.5 时输出 0.875。L87–88 分别应用于卡片和延迟出现的副标题。 |

**为什么不需要保存上一帧的进度？** `boot` 内的函数通过闭包保留场景与节点引用。每次 `renderAt` 都根据传入的秒数重新计算显示值，所以先画第 2 秒再回到第 1 秒，也能重新得到第 1 秒的进度。

## 舞台和场景的数据结构（L1–12）

```ts
export interface StageSize {
  readonly width: number;
  readonly height: number;
}

export interface SceneConfig {
  badge: string;
  title: string;
  subtitle: string;
  duration: number;
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 导出舞台尺寸类型，编译后不产生运行时对象。 |
| 2 | 宽度为只读数值，单位是 CSS 像素。readonly 只约束类型检查。 |
| 3 | 同样定义高度。当前实例见 L23。 |
| 4 | 结束尺寸接口。 |
| 5 | 空行，分隔相邻内容，不参与执行或配置。 |
| 6 | 定义可供 TypeScript 引用的场景数据形状。示例 [scene.js](../../../../examples/hello-frame/scene.js.md) 是普通脚本，没有运行时校验。 |
| 7 | 左上角徽标文字，在 L61 赋给 #badge。 |
| 8 | 主标题，最终写到 h1。 |
| 9 | 副标题，最终写到 p。 |
| 10 | 场景时长，以秒为单位，影响进度计算和 Node 的帧数。 |
| 11 | 结束场景接口。 |
| 12 | 空行，分隔相邻内容，不参与执行或配置。 |

## 页面和 Node 的约定（L13–22）

```ts
interface StageWindow {
  SCENE?: SceneConfig;
  ENGINE?: {
    readonly stage: StageSize;
    readonly scene: SceneConfig;
    renderAt: (t: number) => void;
  }
  __ready?: Promise<number>;
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 13 | 定义浏览器全局对象在本文件里会用到的字段，作用域限于模块。 |
| 14 | SCENE 可缺省，由先加载的场景脚本提供，缺失时见 L79。 |
| 15 | ENGINE 也是可选的，boot 执行到 L100 才挂载。 |
| 16 | 暴露只读的尺寸引用，外部可以查看。Node 仍使用自己定义的尺寸。 |
| 17 | 暴露场景引用。readonly 限制替换属性，未冻结场景内部字段。 |
| 18 | 暴露以秒为参数的绘制函数，直接修改页面，无需返回图像。[render.ts](../../../../packages/engine/src/tools/render.ts.md) L67 调用。 |
| 19 | 结束 ENGINE 内部对象类型。 |
| 20 | __ready 是一个可选 Promise，兑现的数字是时长。Node 在开始截图前等待它。 |
| 21 | 结束全局接口。 |
| 22 | 空行，分隔相邻内容，不参与执行或配置。 |

## 固定值与兜底文案（L23–30）

```ts
const STAGE: StageSize = { width: 1920, height: 1080 };
const DEFAULT_SCENE: SceneConfig = {
  badge: 'PA-01 · 1080p',
  title: 'Hello, Frametell Engine',
  subtitle: 'Deterministic frame-by-frame rendering',
  duration: 3
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 23 | 创建固定的 1920 × 1080 尺寸对象，L100 对外暴露。CSS 和 Node 中各有独立常量，改分辨率要同步更新。 |
| 24 | 开始定义默认场景。只有整个 SCENE 为 null 或 undefined 时才采用。 |
| 25 | 默认徽标，和示例项目里的中文徽标不同。 |
| 26 | 默认英文标题。 |
| 27 | 默认英文副标题，提示按帧渲染。 |
| 28 | 默认播放 3 秒。L85、104 各自还有数字转换失败时的回退。 |
| 29 | 结束默认场景对象。 |
| 30 | 空行，分隔相邻内容，不参与执行或配置。 |

## 范围限制、缓出与查找（L31–39）

```ts
const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
const easeOut = (x: number): number => 1 - Math.pow(1 - clamp(x), 3);

function q<T extends Element>(root: ParentNode, sel: string): T {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`Missing stage element: ${sel}`);
  return el;
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 31 | 先用 min 截去高于 hi 的部分，再用 max 保住下限 lo。默认限制在 0 到 1，避免时间越界。 |
| 32 | 三次缓出函数，先限制输入，再算 `1 - (1 - x)³`。输入 0.5 时已达 0.875，越靠近结尾越慢。 |
| 33 | 空行，分隔相邻内容，不参与执行或配置。 |
| 34 | 定义带泛型的选择器工具。root 能查询子元素，sel 是 CSS 选择器，T 限定为 Element 的子类型。 |
| 35 | 在给定根节点内取首个匹配元素。泛型给编译器提供类型信息，不验证真实标签。 |
| 36 | 元素缺失立即抛出包含选择器的错误，便于对照 L58 的模板查找改名或漏写。 |
| 37 | 检查后返回非空元素，调用方可直接读写属性。 |
| 38 | 结束选择器函数。 |
| 39 | 空行，分隔相邻内容，不参与执行或配置。 |

## 画框和卡片的样式（L40–46）

```ts
function mountStage(scene: SceneConfig) {
  const style = document.createElement('style');
  style.textContent = [
    'html,body{margin:0;overflow:hidden;background:#1C1917}',
    '#frame{width:1920px;height:1080px;position:relative;overflow:hidden;color:#292524;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:radial-gradient(1200px 760px at 32% 28%,#FBF7EE,#F3EBDC 70%,#EAE0CE)}',
    '.grid{position:absolute;inset:0;background-image:radial-gradient(rgba(120,100,80,.14) 1.4px,transparent 1.6px);background-size:40px 40px}',
    '#card{position:absolute;inset:210px 160px;border-radius:28px;background:rgba(255,253,248,.9);border:2px solid rgba(68,64,60,.12);box-shadow:0 24px 60px rgba(28,25,23,.08);padding:88px 96px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between}',
```

| 行号 | 用法与作用 |
| ---: | --- |
| 40 | 接收完整场景，创建样式和节点，返回逐帧需要的元素引用。 |
| 41 | 先创建一个尚未插入文档的 style 标签。 |
| 42 | 把 CSS 按规则分行组织成字符串数组，L53 拼接。 |
| 43 | 去掉 html 和 body 默认外边距，裁剪溢出并提供深色页面底色，避免截图边缘出现滚动条。 |
| 44 | #frame 固定 1920 × 1080，relative 为绝对定位子项提供参照，裁剪超出部分，设置文字和字体回退。浅色径向渐变以 32% 28% 为中心。 |
| 45 | .grid 用绝对定位和 inset:0 覆盖全框，用 40 × 40 像素重复的小圆形渐变形成点阵。 |
| 46 | #card 上下留 210、左右留 160，外框宽 1600、高 660。圆角、半透明填充、边线和阴影形成卡片。border-box 把内边距和边框计入尺寸，纵向 Flex 将三组内容分散排列。 |

## 文字与进度条的样式（L47–55）

```ts
    '.row,.meta{display:flex;align-items:center;justify-content:space-between}',
    '#badge{padding:10px 22px;border-radius:999px;background:#F5E6D3;color:#9A5B25;font-size:26px;font-weight:600}',
    '.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#78716C;font-size:24px}',
    '#clock{font-size:28px} h1{margin:0 0 24px;font-size:84px;line-height:1.15;color:#1C1917} p{margin:0;font-size:38px;line-height:1.5;color:#57534E}',
    '.track{height:18px;margin-top:14px;border-radius:999px;background:#E7E0D3;overflow:hidden}',
    '#bar{height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#D4A574,#B45309)}',
  ].join('');
  document.head.appendChild(style);
```

| 行号 | 用法与作用 |
| ---: | --- |
| 47 | 顶部行与底部标签行使用横向 Flex，垂直居中并把两端文字推开。 |
| 48 | 给徽标设置上下 10、左右 22 像素内边距、胶囊圆角、浅底深字和 26 像素半粗字体。 |
| 49 | 时钟和进度行共用等宽字体回退、灰色和 24 像素字号，减少数字变化时的宽度跳动。 |
| 50 | 时钟单独放大到 28 像素。标题 84 像素、1.15 倍行高，下留 24 像素。段落 38 像素、1.5 倍行高，去掉默认边距。 |
| 51 | 进度槽高 18 像素，上留 14 像素，圆角并裁剪内部色条。 |
| 52 | 色条与槽等高，初始宽度为零，水平方向渐变，L95 逐帧调整宽度。 |
| 53 | 用空串连接规则，避免数组默认逗号破坏 CSS，并赋给 style.textContent。 |
| 54 | 将样式加入 head，浏览器开始应用这组选择器。 |
| 55 | 空行，分隔相邻内容，不参与执行或配置。 |

## 创建层级和填入文案（L56–66）

```ts
  const frame = document.createElement('div');
  frame.id = 'frame';
  frame.innerHTML = `<div class="grid"></div><div id="card"><div class="row"><span id="badge"></span><span id="clock" class="mono">0.00s</span></div><div><h1 id="title"></h1><p id="subtitle"></p></div><div><div class="meta mono"><span>TIMELINE PROGRESS</span><span id="pct">0%</span></div><div class="track"><div id="bar"></div></div></div></div>`
  document.body.appendChild(frame);

  q<HTMLElement>(frame, '#badge').textContent = scene.badge;
  const title = q<HTMLElement>(frame, '#title');
  const subtitle = q<HTMLElement>(frame, '#subtitle');
  title.textContent = scene.title;
  subtitle.textContent = scene.subtitle;
```

| 行号 | 用法与作用 |
| ---: | --- |
| 56 | 新建大画框容器 div。 |
| 57 | 赋予 frame 这个 id，使 L44 的选择器生效。 |
| 58 | 插入固定模板。底层是点阵，卡片依次放徽标和时钟、标题和副标题、进度标签和轨道。时钟初值 0.00s，百分比初值 0%。场景文字不插入 HTML 字符串。 |
| 59 | 将已有子节点的画框挂到 body，因此启动时必须确认 body 已创建。 |
| 60 | 空行，分隔相邻内容，不参与执行或配置。 |
| 61 | 查找徽标并用 textContent 写入纯文本，内容中的标签不会被当成 HTML 解析。 |
| 62 | 缓存标题 h1，供 L64 和 L69 复用。 |
| 63 | 缓存副标题 p，供 L65 和 L70 复用。 |
| 64 | 写入主标题文案。后续绘制只改变其透明度。 |
| 65 | 写入副标题文案。后续绘制改变透明度和位置。 |
| 66 | 空行，分隔相邻内容，不参与执行或配置。 |

## 返回可变节点（L67–76）

```ts
  return {
    card: q<HTMLElement>(frame, '#card'),
    title,
    subtitle,
    clock: q<HTMLElement>(frame, '#clock'),
    pct: q<HTMLElement>(frame, '#pct'),
    bar: q<HTMLElement>(frame, '#bar')
  }
}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 67 | 开始返回元素引用集合，避免每帧重复查询。 |
| 68 | 卡片引用控制整体入场。 |
| 69 | 用属性简写返回主标题节点。 |
| 70 | 返回副标题节点。 |
| 71 | 返回显示当前秒数和总秒数的节点。 |
| 72 | 返回显示整数百分比的节点。 |
| 73 | 返回真正改变宽度的色条，外面的轨道保持不动。 |
| 74 | 结束引用对象。 |
| 75 | 结束挂载函数。 |
| 76 | 空行，分隔相邻内容，不参与执行或配置。 |

## 按需挂载与动画时间（L77–89）

```ts
function boot(): void {
  const win = globalThis as unknown as StageWindow;
  const scene: SceneConfig = win.SCENE ?? DEFAULT_SCENE;
  let refs: ReturnType<typeof mountStage> | null = null;
  const ui = () => (refs ??= mountStage(scene));

  const renderAt = (t: number):void => {
    const el = ui();
    const duration = Math.max(0, 1, Number(scene.duration) || 3);
    const progress = clamp(t / duration);
    const intro = easeOut(t / 0.65);
    const subIntro = easeOut((t - 0.25) / 0.6);
```

| 行号 | 用法与作用 |
| ---: | --- |
| 77 | 定义启动函数，负责选场景、缓存元素、发布接口和通知就绪。 |
| 78 | 把当前页面的 globalThis 通过 unknown 断言为 StageWindow，运行时仍是同一对象。类型断言不做校验。 |
| 79 | 优先使用 [scene.js](../../../../examples/hello-frame/scene.js.md) 发布的对象，只有空值才整体回退，不会逐字段补齐。 |
| 80 | 用 ReturnType 推导挂载结果的类型，初始 null 表示页面还没建好。 |
| 81 | 闭包通过 ??= 延迟创建，只在首次需要时调用 mountStage，后续复用相同节点。 |
| 82 | 空行，分隔相邻内容，不参与执行或配置。 |
| 83 | 创建绝对时间绘制函数，每次只依赖给定秒数和场景，无需累加上一次的变化。 |
| 84 | 取得 L81 缓存的 UI 元素，首次调用也会完成挂载。 |
| 85 | 场景时长先转为数值，假值回退到 3。Math.max 的三个参数中包含 1，因此画面时长至少为 1 秒，0 在此冗余。 |
| 86 | 当前秒数除以画面时长，用 L31 限制在 0 到 1，作为线性进度。 |
| 87 | 从 0 秒开始，0.65 秒内用三次缓出计算卡片和标题的入场比例。 |
| 88 | 副标题延后 0.25 秒，持续 0.6 秒，于 0.85 秒达到 1。负值由 easeOut 内部截为 0。 |
| 89 | 空行，分隔相邻内容，不参与执行或配置。 |

## 将时间写入 DOM（L90–99）

```ts
    el.card.style.opacity = intro.toFixed(3);
    el.card.style.transform = `translateY(${((1 - intro) * 32).toFixed(1)}px) scale(${(0.97 + 0.03 * intro).toFixed(4)})`;
    el.title.style.opacity = intro.toFixed(3);
    el.subtitle.style.opacity = subIntro.toFixed(3);
    el.subtitle.style.transform = `translateY(${((1 - subIntro) * 18).toFixed(1)}px)`;
    el.bar.style.width = `${(progress * 100).toFixed(2)}%`;
    el.pct.textContent = `${Math.round(progress * 100)}%`;
    el.clock.textContent = `${t.toFixed(2)}s / ${duration.toFixed(2)}s`;
  }
```

| 行号 | 用法与作用 |
| ---: | --- |
| 90 | 把卡片整体透明度从 0 提至 1，保留三位小数。子元素也受父级透明度影响。 |
| 91 | 卡片由向下偏移 32 像素、缩放 0.97 过渡到偏移 0、缩放 1，分别保留一位和四位小数。 |
| 92 | 主标题自身也淡入，和卡片的透明效果叠加。 |
| 93 | 副标题使用延后的比例设置透明度。 |
| 94 | 在卡片整体移动之外，副标题自身还会从向下 18 像素回到原位。 |
| 95 | 将线性进度转为百分比字符串，保留两位，写入色条宽度。 |
| 96 | 百分比标签单独四舍五入到整数，可能与色条宽度的显示精度不同。 |
| 97 | 用两位小数显示传入的秒数和画面时长，t 本身没有按进度截断。 |
| 98 | 结束绘制函数，截图由 Node 另行发起。 |
| 99 | 空行，分隔相邻内容，不参与执行或配置。 |

## 启动顺序和就绪信号（L100–111）

```ts
  win.ENGINE = { stage: STAGE, scene, renderAt };
  win.__ready = new Promise<number>((resolve) => {
    const start = () => {
      renderAt(0);
      resolve(Number(scene.duration) || 3);
    }
    if (document.body) start()
    else document.addEventListener('DOMContentLoaded', start, { once: true });
  })
};

boot();
```

| 行号 | 用法与作用 |
| ---: | --- |
| 100 | 发布尺寸、场景和绘制函数。[render.ts](../../../../packages/engine/src/tools/render.ts.md) L67 通过页面全局变量访问它。 |
| 101 | 创建并公开返回数字的 Promise，供 Node L55 等待。执行器立即安排初始化。 |
| 102 | 定义首次绘制和兑现时长的函数。 |
| 103 | 先绘制 0 秒的初始状态。此时卡片透明，背景和点阵可见。这次没有截图。 |
| 104 | 以场景时长的数值兑现 Promise，假值回退到 3。这里没有 L85 的 1 秒下限。 |
| 105 | 结束启动回调。 |
| 106 | 若 body 已经存在就立即运行，适合脚本在页面后部执行的情况。 |
| 107 | 否则等 DOMContentLoaded，只监听一次。示例脚本在 head 中执行，通常走此分支。 |
| 108 | 结束 Promise 执行器和赋值。即使稍后才兑现，Node 也可以先拿到 Promise。 |
| 109 | 结束 boot 定义。 |
| 110 | 空行，分隔相邻内容，不参与执行或配置。 |
| 111 | 实际执行启动函数。浏览器每次装入这份脚本都会调用一次。 |

## 末尾留白（L112–139）

| 行号 | 用法与作用 |
| ---: | --- |
| 112–139 | 文件末尾的 28 个空行，不会再触发启动或绘制。 |

## 为什么短场景的进度条走不完

假设只把 [scene.js](../../../../examples/hello-frame/scene.js.md) L5 改为 `0.5`，帧率仍是 30。L104 通知 Node 时长为 0.5 秒，因此只截 15 帧。L85 却用 1 秒做分母，末帧 `t = 14 / 30`，条宽为 46.67%，标签是 47%。正常 3 秒示例的末帧为 98.89%，原因是最后一次采样在 `89 / 30` 而非 3 秒。
