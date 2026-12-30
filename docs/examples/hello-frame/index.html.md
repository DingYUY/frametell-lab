# 示例页面的脚本顺序

[总览与流程图](../../README.md) · [查看原文件](../../../examples/hello-frame/index.html) · `examples/hello-frame/index.html` · 10 行

[渲染器](../../packages/engine/src/tools/render.ts.md) L35 约定入口名，L53 在浏览器中打开它。这个文件只负责装载脚本，画面节点由 [stage.ts](../../packages/engine/src/runtime/stage.ts.md) 创建。

## 文档结构与加载次序（L1–10）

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
| 1 | 声明 HTML5 文档，使浏览器使用标准模式布局。 |
| 2 | 根元素声明页面主要语言为简体中文。 |
| 3 | 打开 head，提供元数据和启动脚本。 |
| 4 | 指定 UTF-8，保证中文文案按正确编码解读。 |
| 5 | 设置浏览器标签标题。画面内的标题来自下一行加载的场景数据。 |
| 6 | 相对本页加载 [scene.js](../../examples/hello-frame/scene.js.md)。普通外部脚本没有 async 或 defer，解析器等待它执行完，再执行下一份脚本。 |
| 7 | 沿 [目录链接](../../packages/engine/src/tools/project.ts.md) 加载打包后的舞台。boot 此时读取 SCENE，若顺序颠倒可能选中默认场景。 |
| 8 | 结束 head。两个脚本都已在 body 标签之前出现。 |
| 9 | 空 body 提供挂载点。舞台在 DOMContentLoaded 后向这里追加 #frame。 |
| 10 | 结束文档。此后 Node 通过页面全局对象驱动逐帧绘制。 |
