# 示例场景的文案与时长

[总览与流程图](../../README.md) · [查看原文件](../../../examples/hello-frame/scene.js) · `examples/hello-frame/scene.js` · 11 行

> 表中行号对应当前源文件，新增的行前注释与代码合并说明。下方摘录省略这些注释。

## 文件作用

这是示例的内容入口。[index.html](../../examples/hello-frame/index.html.md) L12 加载它时，顶层赋值立即生效，把文案和时长写入当前页面的 `globalThis.SCENE`。文件本身没有函数，数据由 [stage.ts](../../packages/engine/src/runtime/stage.ts.md) 读取。

## 哪个函数使用哪个字段

| 场景字段 | 读取位置 | 修改后影响 |
| --- | --- | --- |
| `badge`、`title`、`subtitle` | `mountStage` L108–116 | 首次挂载时填入徽标、标题和副标题。后续帧复用这些节点。 |
| `duration` | `start` L186 和 `renderAt` L151–153 | 前者将秒数回传给 Node 计算总帧数，后者用它计算画面进度。 |

`boot` L140 按整个对象选择默认值。单独漏填 `subtitle` 时，没有自动补齐默认副标题的逻辑。

## 场景对象（L1–11）

```js
globalThis.SCENE = {
  badge: 'PA-01 · 确定性视频内核',
  title: 'Hello, Frametell Engine',
  subtitle: '用代码精确驱动时间轴与画面，稳定输出每一帧 1080p 视频。',
  duration: 3,
};
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 给当前页面的全局对象添加 SCENE 属性，让下一份脚本能读取。它不会自动出现在 Node 的 globalThis 中。 |
| 3–4 | badge 写入左上角徽标 #badge，圆角和颜色由舞台 L84 定义。 |
| 5–6 | title 写入 #title 对应的 h1，入场透明度由舞台 L164 更新。 |
| 7–8 | subtitle 写入 #subtitle 对应的 p，延后 0.25 秒开始淡入。这里的 1080p 是文案，改字不会改变分辨率。 |
| 9–10 | duration 以秒计。舞台 L186 通过 __ready 回传 3，[渲染器](../../packages/engine/src/tools/render.ts.md) L100 将其乘以 30 fps，得到 90 帧。 |
| 11 | 结束对象和赋值语句。没有模块导出，也没有主动开始计时。 |

修改此文件只需在下次渲染时重新加载页面。若仅将 duration 改为 5，30 fps 下计划帧数会变为 150，入场动画仍按原来的秒数播放。
