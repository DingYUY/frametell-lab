# Frametell Lab 源码导读

初次阅读先看 [两分钟入门](项目入门.md)，按图中编号在源码里搜索“步骤 05”等注释。了解设计取舍可以继续读 [视频渲染方案总结](视频渲染方案总结.md)。

![从命令行到 MP4 的九步架构流程图](视频渲染架构.svg)

**一段 3 秒的网页动画如何变成 90 帧视频？** [命令行](apps/cli/src/cli.ts.md) 把 30 fps 交给 [渲染器](packages/engine/src/tools/render.ts.md)。渲染器向 [浏览器舞台](packages/engine/src/runtime/stage.ts.md) 依次传入 0、1/30、2/30 … 89/30 秒。每传一次就截一张图。FFmpeg 按每秒 30 张的速度解释这些图片，生成 `examples/hello-frame/out/hello-frame.mp4`。

下面的图可以在支持 Mermaid 的 Markdown 预览中查看。每张图下方都有文字和源码行号，文末的文件索引可直接跳到逐行说明。

## 1. 从命令到成片

```mermaid
flowchart TD
    A["根脚本 pnpm render:hello"] --> B["Node 加载 cli.js 和引擎工具"]
    B --> C["CLI 解析项目目录、帧率和文件名"]
    C --> D["renderProject 检查入口并链接引擎"]
    D --> E["Chromium 打开 index.html"]
    E --> F["scene.js 提供文案和 3 秒时长"]
    F --> G["stage.js 挂载 DOM 并兑现 __ready"]
    G --> H["Node 计算 90 帧并启动 FFmpeg"]
    H --> I["按索引设置时间、截图、写入管道"]
    I --> J{"还有下一帧吗？"}
    J -->|有| I
    J -->|正常写完| K["结束输入并等待 MP4 写完"]
    K --> L["关闭浏览器，CLI 打印摘要"]
```

- **Node 决定何时画。** [render.ts](packages/engine/src/tools/render.ts.md) L111–125 用帧序号算出页面时间。即使一帧处理了 200 毫秒，下一张的时间也只前进 1/30 秒。
- **浏览器决定画什么。** [scene.js](examples/hello-frame/scene.js.md) 只给出文案和时长。[stage.ts](packages/engine/src/runtime/stage.ts.md) L68–133 创建元素，L147–175 根据指定秒数更新位置、透明度和进度。
- **FFmpeg 决定如何编码。** 图片按顺序从标准输入进入，输出为 H.264 视频和 MP4 容器。当前命令没有音频输入，也没有按帧保存 JPEG 文件。

> **运行前先核对路径。** [project.ts](packages/engine/src/tools/project.ts.md) L18–24 会移除项目里的 `engine` 再重建链接，真实同名目录也会被递归删除。[render.ts](packages/engine/src/tools/render.ts.md) L34 的 `-y` 允许覆盖同名输出。请先确认这两个位置可以替换。

## 2. 构建时三个入口如何产生

```mermaid
flowchart TD
    A["pnpm-workspace.yaml 发现两个包"] --> B["CLI 通过 workspace:* 依赖 engine"]
    B --> C["根目录 pnpm build"]
    C --> D["引擎 tsc 编译 src/tools"]
    D --> E["dist/tools 下的 JS、声明和源映射"]
    D --> F["tsc 只检查 src/runtime"]
    F --> G["esbuild 打包 stage.ts"]
    G --> H["dist/runtime/stage.js"]
    G --> I["CLI 包执行 tsc"]
    E -->|提供类型| I
    I --> J["apps/cli/dist/cli.js"]
    J -->|按包名导入| K["engine 的 exports"]
    K -->|运行时| M["dist/tools/render.js"]
    H -->|相对路径加载| L["示例 index.html 使用舞台"]
```

[根清单](package.json.md) L9–11 是三个命令的起点。准备好 Node.js 22 或更高版本和 pnpm 后，在仓库根目录依次使用 `pnpm install`、`pnpm build`、`pnpm render:hello`。渲染还需要可执行的 FFmpeg 与可启动的 Chromium 或 Chrome。`pnpm typecheck` 已包含一次构建，单独运行 `pnpm render:hello` 则直接使用上次的构建结果。

| 查找谁 | 入口如何解析 | 改动后何时生效 |
| --- | --- | --- |
| 命令行 | 根清单直接用 Node 执行 `apps/cli/dist/cli.js` | 改 cli.ts 后重新构建 |
| Node 工具 | [CLI 包](apps/cli/package.json.md) 链接工作区引擎，[引擎 exports](packages/engine/package.json.md) 将 tools/render.js 映射到 dist/tools/render.js，类型指向同名 .d.ts | 改 tools 源码后重新构建 |
| 浏览器舞台 | [HTML](examples/hello-frame/index.html.md) L14 经 `examples/hello-frame/engine` 目录链接访问 `packages/engine/dist/runtime/stage.js` | 改 stage.ts 后重新构建 |
| 示例数据 | HTML L12 直接加载同目录的 scene.js | 改文案或时长后重新渲染即可 |

## 3. 启动时哪些条件会提前结束

```mermaid
flowchart TD
    A["导入 bins.js，计算 FFMPEG"] --> B{"有 FFMPEG_PATH 吗？"}
    B -->|有| C["直接采用该值"]
    B -->|无| D{"ffmpeg-static 能运行吗？"}
    D -->|能| E["采用包提供的路径"]
    D -->|不能| F{"PATH 中的 ffmpeg 能运行吗？"}
    F -->|不能| G["导入时抛错"]
    F -->|能| H["采用命令名 ffmpeg"]
    C --> I{"子命令为 render 吗？"}
    E --> I
    H --> I
    I -->|否| J["显示用法并退出"]
    I -->|是| K{"帧率有效且入口存在吗？"}
    K -->|否| L["main 捕获错误，退出码 1"]
    K -->|是| M["重建 engine 链接并创建 out"]
    M --> N["按环境变量、平台路径、默认位置找浏览器"]
    N --> O["启动 Chromium 并打开页面"]
```

[工具探测](packages/engine/src/tools/bins.ts.md) L40 在 [main](apps/cli/src/cli.ts.md) L51 运行前执行。因此即便只想看用法，缺少 FFmpeg 也可能先得到导入错误。`FFMPEG_PATH` 和 `CHROME_PATH` 都直接采用环境变量的值，错误路径可能到启动程序时才暴露。

[cli.ts](apps/cli/src/cli.ts.md) L15 把第二个位置固定当目录。单独传 `render` 会用默认示例。传选项时应写全目录，例如 `render examples/hello-frame --fps 24 --out demo.mp4`。无命令时显示用法并以 0 退出，非空未知命令以 1 退出。

## 4. 两个运行环境如何交换一帧

```mermaid
sequenceDiagram
    participant N as Node 渲染器
    participant P as 示例页面
    participant S as 浏览器舞台
    participant F as FFmpeg
    N->>P: 打开 index.html
    P->>P: scene.js 设置 globalThis.SCENE
    P->>S: 执行 stage.js 并调用 boot
    S->>S: 发布 ENGINE 和 __ready
    S->>S: body 可用后调用 renderAt(0)
    N->>S: 在页面环境读取 __ready
    S-->>N: 返回场景秒数 3
    N->>F: 创建编码进程，输入帧率 30
    loop 索引 0 至 89
        N->>S: 传入 t = frame / fps
        S->>S: 更新透明度、位置、进度和时钟
        S-->>N: renderAt 完成
        N->>P: CDP 截取整个视口
        P-->>N: Base64 编码的 JPEG
        N->>F: 解码为 Buffer 后写入 stdin
    end
    N->>F: 结束输入
    F-->>N: close 事件携带退出码
```

[stage.ts](packages/engine/src/runtime/stage.ts.md) L178–191 在浏览器中创建 `ENGINE` 和 `__ready`。[render.ts](packages/engine/src/tools/render.ts.md) L93、115 通过 `page.evaluate` 在该页面内读它们。两端的 `StageWindow` 只描述各自需要的字段，类型本身不会搬运数据。首次 `renderAt(0)` 用于建立页面，帧循环再调用一次才保存第一张图。

| 第几张 | 内部索引 | 画面时钟 | 条宽与标签 | 写入后报告 |
| ---: | ---: | --- | --- | --- |
| 1 | 0 | 0.00s / 3.00s | 0.00% 和 0%，卡片透明 | 无 |
| 30 | 29 | 0.97s / 3.00s | 32.22% 和 32% | 30/90 |
| 31 | 30 | 1.00s / 3.00s | 33.33% 和 33% | 无 |
| 60 | 59 | 1.97s / 3.00s | 65.56% 和 66% | 60/90 |
| 90 | 89 | 2.97s / 3.00s | 98.89% 和 99% | 90/90 |

**为什么视频有 3 秒，末帧却显示 2.97 秒？** 每张图片占 1/30 秒，最后一张从 89/30 秒开始，显示到 90/30 秒。3 秒是片尾边界。进度日志按已提交的图片数计数，日志括号里的秒数则是实际处理耗时。

## 5. 编码器写入和退出

```mermaid
flowchart TD
    A{"还有帧且退出码为 null？"} -->|是| B["绘制并截图，写入 stdin"]
    B --> C{"write 返回 true？"}
    C -->|否| D["等待 drain 或进程 close"]
    D --> E["达到报告条件时通知 CLI"]
    C -->|是| E
    E --> A
    A -->|否| F["stdin.end 通知输入结束"]
    F --> G["等待 close"]
    G --> H{"退出码为 0？"}
    H -->|是| I["读取文件大小并准备摘要"]
    H -->|否| J["准备抛出编码错误"]
    I --> K["finally 尝试关闭浏览器"]
    J --> K
    L["页面操作或截图抛出异常"] --> K
    K --> M["成功返回摘要，失败向上抛错"]
```

[render.ts](packages/engine/src/tools/render.ts.md) L48–51 处理**背压**。当输入管道积压时，`write` 返回 false，这一帧已提交。等待 `drain` 后再送下一帧，可避免不断堆积图片。若进程已关闭，等待 `close` 的分支也能结束本次等待。

L128–134 在输入结束后检查退出码，成功才读取文件大小。即使终端已经显示 `90/90`，仍要等到 `Done` 才拿到摘要。摘要里的帧数来自计划数，未对文件重新计帧。

L136–139 的 `finally` 仅负责尝试关闭浏览器，最多等待约 3 秒。若截图阶段抛错，可能跳过正常的 `stdin.end()`，这里也没有移除未完成的视频。

## 6. 按现象定位代码

| 现象 | 优先查看 | 判断方法 |
| --- | --- | --- |
| 修改舞台后画面保持原样 | [引擎包 L22](packages/engine/package.json.md) | HTML 使用打包文件，核对是否重新构建 |
| 只出现默认英文文案 | [HTML L12–14](examples/hello-frame/index.html.md) 与 [舞台 L140](packages/engine/src/runtime/stage.ts.md) | 确认 SCENE 在 boot 之前已赋值 |
| 日志出现 Invalid scene duration | [渲染器 L93–95](packages/engine/src/tools/render.ts.md) | 先看页面错误与引擎链接，再查 __ready 是否返回有限正数 |
| 半秒场景进度只走一半 | [舞台 L151、186](packages/engine/src/runtime/stage.ts.md) | 画面分母至少 1 秒，通知 Node 的时长却可为 0.5 秒 |
| 调整分辨率后裁切错位 | [渲染器 L17、86、102](packages/engine/src/tools/render.ts.md) 与 [舞台 L39、76](packages/engine/src/runtime/stage.ts.md) | 比对视口、截图区域、舞台尺寸和实际 CSS 宽高 |

## 7. 按调用顺序查函数

| 执行阶段 | 函数所在文件 | 要跟踪的调用 |
| --- | --- | --- |
| 加载引擎 | [bins.ts](packages/engine/src/tools/bins.ts.md) | 模块加载时，`findFfmpeg` 按需调用 `canRunFfmpeg`，将结果存入 `FFMPEG`。 |
| 解析命令 | [cli.ts](apps/cli/src/cli.ts.md) | `main` 调用 `flagValue` 取选项，再把 `onProgress` 交给 `renderProject`。 |
| 准备项目 | [project.ts](packages/engine/src/tools/project.ts.md) | `renderProject` 调用 `linkEngine` 创建页面需要的目录链接，再从 bins.ts 调用 `findChrome`。 |
| 初始化页面 | [stage.ts](packages/engine/src/runtime/stage.ts.md) | `boot` 安排 `start`。首次 `renderAt` 通过 `ui` 调用 `mountStage`，用 `q` 找到节点并缓存。 |
| 循环写帧 | [render.ts](packages/engine/src/tools/render.ts.md) | `spawnEncoder` 启动一次。每帧由页面的 `renderAt` 调用 `clamp` 和 `easeOut` 计算画面，Node 截图后调用 `writeFrame`。 |
| 结束任务 | [render.ts](packages/engine/src/tools/render.ts.md) | 正常写完后等待编码器退出，`finally` 调用 `closeSafely`，结果或异常回到 CLI。 |

## 8. 逐文件阅读索引

TypeScript 配置、工作区设置和 Git 忽略规则的注释直接写在原文件里。三份 package.json 需保持严格 JSON，pnpm-lock.yaml 由 pnpm 生成，这四份文件的行前注释见下表链接中的配置片段。

按原目录保存，文件名保留原后缀再追加 `.md`。每页先说明文件作用，有函数的页面再列出参数、返回值、调用关系和回调时机，最后按原始行号解释源码。L 表示原文件的行号，新增行前注释与对应代码合并标注，连续空白行合并标明范围。

| 原文件路径（点击阅读说明） | 行数 | 阅读重点 |
| --- | ---: | --- |
| [package.json](package.json.md) | 17 | 根包与常用命令 |
| [pnpm-workspace.yaml](pnpm-workspace.yaml.md) | 13 | pnpm 如何发现包和处理安装脚本 |
| [pnpm-lock.yaml](pnpm-lock.yaml.md) | 482 | 依赖版本与快照逐行对照 |
| [tsconfig.base.json](tsconfig.base.json.md) | 29 | Node 工程共用的编译选项 |
| [.gitignore](.gitignore.md) | 14 | 仓库忽略规则 |
| [.openidea/.gitignore](.openidea/.gitignore.md) | 5 | IDE 的本地状态 |
| [apps/cli/package.json](apps/cli/package.json.md) | 9 | CLI 包与命令映射 |
| [apps/cli/tsconfig.json](apps/cli/tsconfig.json.md) | 13 | CLI 的 TypeScript 编译范围 |
| [apps/cli/src/cli.ts](apps/cli/src/cli.ts.md) | 56 | 命令行如何发起一次渲染 |
| [packages/engine/package.json](packages/engine/package.json.md) | 24 | 引擎的包导出与两套构建 |
| [packages/engine/tsconfig.json](packages/engine/tsconfig.json.md) | 13 | 引擎的 Node 编译配置 |
| [packages/engine/tsconfig.runtime.json](packages/engine/tsconfig.runtime.json.md) | 23 | 浏览器舞台的类型检查 |
| [packages/engine/src/tools/bins.ts](packages/engine/src/tools/bins.ts.md) | 61 | 查找 FFmpeg 和浏览器 |
| [packages/engine/src/tools/project.ts](packages/engine/src/tools/project.ts.md) | 27 | 让示例页找到引擎 |
| [packages/engine/src/tools/render.ts](packages/engine/src/tools/render.ts.md) | 140 | 从项目目录到 H.264 视频 |
| [packages/engine/src/runtime/stage.ts](packages/engine/src/runtime/stage.ts.md) | 224 | 浏览器舞台与时间轴 |
| [examples/hello-frame/index.html](examples/hello-frame/index.html.md) | 18 | 示例页面的脚本顺序 |
| [examples/hello-frame/scene.js](examples/hello-frame/scene.js.md) | 11 | 示例场景的文案与时长 |

共覆盖当前 Git 跟踪的 18 个源码、示例和配置文件，合计 1,179 行（含注释和空行）。第三方依赖、编译产物、视频、目录链接和 IDE 个人状态没有单独逐行展开。
