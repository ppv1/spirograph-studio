# 万花尺画板（Spirograph Studio）

面向儿童的创意绘画工具，将经典万花尺玩具数字化为网页应用。

## 功能

- 多种参数化外框形状（圆形、多边形、椭圆、星形、花瓣）
- 动画展示绘画过程（播放/暂停/进度拖拽/速度调节）
- 可调节画笔颜色和粗细
- 多图层叠加创作
- 导出 PNG/JPG 图片、JSON 配置、GIF 动画、WebM 视频

## 使用

直接在浏览器中打开 `index.html` 即可使用。

## 开发

### 运行测试

在浏览器中打开 `tests/test-runner.html` 运行单元测试。

### 项目结构

- `js/shapes.js` - 外框形状参数化定义
- `js/gear.js` - 齿轮运动计算
- `js/layers.js` - 图层管理
- `js/canvas.js` - Canvas 渲染引擎
- `js/animation.js` - 动画控制
- `js/export.js` - 导出功能
- `js/presets.js` - 预设模板
- `js/ui.js` - UI 交互
- `js/app.js` - 主控制器
