# 示例页面的脚本顺序

[总览与流程图](../../README.md) · [查看原文件](../../../examples/hello-frame/index.html) · `examples/hello-frame/index.html` · 18 行

> 表中行号对应当前源文件，新增的行前注释与代码合并说明。下方摘录省略这些注释。

## 文件作用

这是 [renderProject](../../packages/engine/src/tools/render.ts.md) L58、90 寻找和打开的页面入口。它向浏览器声明文档结构、脚本加载顺序和舞台的挂载位置。文件里没有内联函数，启动行为来自两个外部脚本。

## 脚本怎样接力

1. L12 先执行 [scene.js](../../examples/hello-frame/scene.js.md)，将场景对象放入当前页面的 `globalThis.SCENE`。
2. L14 通过 [目录链接](../../packages/engine/src/tools/project.ts.md) 执行 `stage.js`。[boot()](../../packages/engine/src/runtime/stage.ts.md) 立即读取场景，登记页面就绪时要运行的 `start`。
3. L17 的 body 解析完成后，`start` 会在 DOMContentLoaded 时调用 `renderAt(0)`。首次绘制把画框追加到 body，之后才通知 Node 可以读取时长。

如果颠倒脚本顺序，`boot` 可能已经选用了默认场景。即使稍后再给 `SCENE` 赋值，当前闭包里选中的场景也不会跟着替换。

## 文档结构与加载次序（L1–18）

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <title>Hello Frametell Engine</title>
    <script src="scene.js"></script>
    <script src="engine/dist/runtime/stage.js"></script>
  </head>
  <body></body>
</html>
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1–2 | 声明 HTML5 文档，使浏览器使用标准模式布局。 |
| 3–4 | 根元素声明页面主要语言为简体中文。 |
| 5–6 | 打开 head，提供元数据和启动脚本。 |
| 7–8 | 指定 UTF-8，保证中文文案按正确编码解读。 |
| 9–10 | 设置浏览器标签标题。画面内的标题来自随后加载的场景数据。 |
| 11–12 | 相对本页加载 [scene.js](../../examples/hello-frame/scene.js.md)。普通外部脚本没有 async 或 defer，解析器等待它执行完，再执行下一份脚本。 |
| 13–14 | 沿 [目录链接](../../packages/engine/src/tools/project.ts.md) 加载打包后的舞台。boot 此时读取 SCENE，若顺序颠倒可能选中默认场景。 |
| 15 | 结束 head。两个脚本都已在 body 标签之前出现。 |
| 16–17 | 空 body 提供挂载点。舞台在 DOMContentLoaded 后向这里追加 #frame。 |
| 18 | 结束文档。此后 Node 通过页面全局对象驱动逐帧绘制。 |
