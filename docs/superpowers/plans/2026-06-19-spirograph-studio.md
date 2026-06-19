# 万花尺数字画板（Spirograph Studio）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个面向儿童的网页端万花尺绘画工具，支持参数化外框形状、动画绘制过程、多图层叠加和多种导出格式。

**Architecture:** 原生 HTML/CSS/JavaScript 单页应用，无框架依赖。核心数学逻辑（形状、齿轮）通过 Node.js 单元测试验证，UI 和 Canvas 渲染通过浏览器集成测试验证。模块化设计，每个文件职责单一。

**Tech Stack:** HTML5 Canvas 2D API、原生 JavaScript（ES6+）、Node.js（测试）、gif.js（GIF 导出）、MediaRecorder API（视频导出）

---

## 文件结构

```
spirograph-studio/
├── index.html                  # 主页面
├── css/
│   ├── style.css               # 主样式（布局、组件）
│   └── theme.css               # 主题色彩（儿童友好配色）
├── js/
│   ├── shapes.js               # 外框形状参数化定义（Circle/Polygon/Ellipse/Star/Flower）
│   ├── gear.js                 # 齿轮运动计算与路径生成
│   ├── layers.js               # 图层管理（增删改查、顺序、可见性）
│   ├── canvas.js               # Canvas 渲染引擎
│   ├── animation.js            # 动画控制引擎
│   ├── export.js               # 导出功能（PNG/JPG/JSON/GIF/WebM）
│   ├── presets.js              # 预设模板
│   ├── ui.js                   # UI 交互逻辑
│   └── app.js                  # 主应用控制器
├── tests/
│   ├── test-runner.html        # 浏览器测试运行器
│   ├── test-shapes.js          # 形状引擎测试
│   ├── test-gear.js            # 齿轮引擎测试
│   ├── test-layers.js          # 图层管理测试
│   └── test-integration.html   # 集成测试页面
├── lib/
│   └── gif.js                  # GIF 导出库（第三方，CDN 引入）
└── README.md                   # 项目说明
```

**模块职责说明：**
- `shapes.js`：纯数学逻辑，定义 5 种参数化形状，可在 Node.js 和浏览器中运行
- `gear.js`：纯数学逻辑，根据形状和齿轮参数计算笔尖轨迹
- `layers.js`：纯数据逻辑，管理图层数据结构
- `canvas.js`：依赖浏览器 Canvas API，负责所有绘制操作
- `animation.js`：依赖 requestAnimationFrame，控制动画播放
- `export.js`：依赖浏览器 API，处理导出
- `presets.js`：预设配置数据
- `ui.js`：DOM 操作和事件绑定
- `app.js`：协调所有模块

---

## Task 1: 项目初始化与基础结构

**Files:**
- Create: `spirograph-studio/index.html`
- Create: `spirograph-studio/css/theme.css`
- Create: `spirograph-studio/css/style.css`
- Create: `spirograph-studio/README.md`

- [ ] **Step 1: 创建项目目录结构**

Run:
```bash
mkdir -p spirograph-studio/css spirograph-studio/js spirograph-studio/tests spirograph-studio/lib spirograph-studio/assets/icons
```

- [ ] **Step 2: 创建 theme.css（儿童友好主题）**

Create `spirograph-studio/css/theme.css`:
```css
:root {
  /* 主色调 - 活泼明亮的彩虹色系 */
  --color-primary: #6C5CE7;
  --color-secondary: #00CEC9;
  --color-accent: #FFEAA7;
  --color-success: #00B894;
  --color-danger: #FF6B6B;
  --color-warning: #FDCB6E;

  /* 背景色 - 柔和 */
  --bg-main: #F8F9FA;
  --bg-panel: #FFFFFF;
  --bg-canvas: #FAFAFA;
  --bg-toolbar: #2D3436;

  /* 文字色 */
  --text-primary: #2D3436;
  --text-secondary: #636E72;
  --text-light: #FFFFFF;

  /* 边框 */
  --border-color: #DFE6E9;
  --border-radius: 12px;
  --border-radius-sm: 8px;

  /* 阴影 */
  --shadow-sm: 0 2px 4px rgba(0,0,0,0.08);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.12);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.16);

  /* 尺寸 */
  --toolbar-height: 56px;
  --panel-width: 280px;
  --control-height: 44px;
  --canvas-size: 600px;

  /* 预设色板 - 12种儿童喜欢的颜色 */
  --palette-1: #FF6B6B;
  --palette-2: #4ECDC4;
  --palette-3: #FFE66D;
  --palette-4: #95E1D3;
  --palette-5: #C7CEEA;
  --palette-6: #FFAAA5;
  --palette-7: #FF8C94;
  --palette-8: #6C5CE7;
  --palette-9: #00CEC9;
  --palette-10: #FD79A8;
  --palette-11: #FDCB6E;
  --palette-12: #636E72;
}
```

- [ ] **Step 3: 创建 style.css（主布局样式）**

Create `spirograph-studio/css/style.css`:
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: var(--bg-main);
  color: var(--text-primary);
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 顶部工具栏 */
.toolbar {
  height: var(--toolbar-height);
  background: var(--bg-toolbar);
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 8px;
  box-shadow: var(--shadow-sm);
  z-index: 10;
}

.toolbar-title {
  color: var(--text-light);
  font-size: 18px;
  font-weight: bold;
  margin-right: auto;
}

.toolbar-btn {
  min-height: var(--control-height);
  min-width: var(--control-height);
  padding: 0 16px;
  border: none;
  border-radius: var(--border-radius-sm);
  background: rgba(255,255,255,0.1);
  color: var(--text-light);
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s;
}

.toolbar-btn:hover {
  background: rgba(255,255,255,0.2);
}

.toolbar-btn:active {
  transform: scale(0.96);
}

/* 主内容区 */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左侧控制面板 */
.control-panel {
  width: var(--panel-width);
  background: var(--bg-panel);
  border-right: 1px solid var(--border-color);
  overflow-y: auto;
  padding: 16px;
}

.panel-section {
  margin-bottom: 20px;
}

.panel-section h3 {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* 形状选择按钮组 */
.shape-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.shape-btn {
  height: 60px;
  border: 2px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  background: var(--bg-panel);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: all 0.2s;
}

.shape-btn:hover {
  border-color: var(--color-primary);
}

.shape-btn.active {
  border-color: var(--color-primary);
  background: rgba(108, 92, 231, 0.1);
}

/* 滑块控件 */
.slider-group {
  margin-bottom: 12px;
}

.slider-group label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 4px;
  color: var(--text-secondary);
}

.slider-group input[type="range"] {
  width: 100%;
  height: 24px;
  cursor: pointer;
}

.slider-value {
  font-weight: bold;
  color: var(--color-primary);
}

/* 颜色选择器 */
.color-palette {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
  margin-bottom: 8px;
}

.color-swatch {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: transform 0.15s;
}

.color-swatch:hover {
  transform: scale(1.15);
}

.color-swatch.active {
  border-color: var(--text-primary);
  transform: scale(1.15);
}

.color-custom {
  width: 100%;
  height: 36px;
  border: 2px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
}

/* 图层列表 */
.layer-list {
  list-style: none;
}

.layer-item {
  display: flex;
  align-items: center;
  padding: 8px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  margin-bottom: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.layer-item:hover {
  background: var(--bg-main);
}

.layer-item.active {
  border-color: var(--color-primary);
  background: rgba(108, 92, 231, 0.05);
}

.layer-item input[type="checkbox"] {
  margin-right: 8px;
  width: 18px;
  height: 18px;
}

.layer-name {
  flex: 1;
  font-size: 13px;
}

.layer-btn {
  border: none;
  background: none;
  cursor: pointer;
  padding: 4px;
  font-size: 16px;
  color: var(--text-secondary);
}

.add-layer-btn {
  width: 100%;
  padding: 10px;
  border: 2px dashed var(--border-color);
  border-radius: var(--border-radius-sm);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.add-layer-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* 中央画布区 */
.canvas-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-main);
  padding: 20px;
}

.canvas-container {
  background: var(--bg-canvas);
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

#mainCanvas {
  display: block;
  background: white;
}

/* 底部动画控制栏 */
.animation-bar {
  height: 64px;
  background: var(--bg-panel);
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 16px;
  box-shadow: 0 -2px 4px rgba(0,0,0,0.04);
}

.anim-btn {
  min-width: 44px;
  min-height: 44px;
  border: none;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s;
}

.anim-btn:hover {
  transform: scale(1.08);
}

.anim-btn:active {
  transform: scale(0.95);
}

.anim-btn.secondary {
  background: var(--bg-main);
  color: var(--text-primary);
}

.progress-container {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: var(--border-color);
  border-radius: 4px;
  cursor: pointer;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 4px;
  width: 0%;
  transition: width 0.05s;
}

.progress-handle {
  position: absolute;
  width: 16px;
  height: 16px;
  background: white;
  border: 2px solid var(--color-primary);
  border-radius: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  cursor: grab;
}

.progress-text {
  font-size: 13px;
  color: var(--text-secondary);
  min-width: 40px;
  text-align: right;
}

.speed-select {
  padding: 6px 12px;
  border: 2px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  font-size: 14px;
  cursor: pointer;
  background: white;
}

/* 模态对话框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-overlay.active {
  display: flex;
}

.modal {
  background: white;
  border-radius: var(--border-radius);
  padding: 24px;
  max-width: 400px;
  box-shadow: var(--shadow-lg);
}

.modal h2 {
  margin-bottom: 12px;
}

.modal p {
  margin-bottom: 20px;
  color: var(--text-secondary);
}

.modal-btn {
  padding: 10px 24px;
  border: none;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  font-size: 14px;
  margin-right: 8px;
}

.modal-btn.confirm {
  background: var(--color-danger);
  color: white;
}

.modal-btn.cancel {
  background: var(--bg-main);
  color: var(--text-primary);
}

/* Toast 提示 */
.toast {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-toolbar);
  color: white;
  padding: 12px 24px;
  border-radius: var(--border-radius-sm);
  font-size: 14px;
  box-shadow: var(--shadow-md);
  opacity: 0;
  transition: opacity 0.3s;
  z-index: 200;
}

.toast.show {
  opacity: 1;
}
```

- [ ] **Step 4: 创建 index.html 基础结构**

Create `spirograph-studio/index.html`:
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>万花尺画板 - 创意绘画工具</title>
  <link rel="stylesheet" href="css/theme.css">
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <!-- 顶部工具栏 -->
  <div class="toolbar">
    <span class="toolbar-title">🎨 万花尺画板</span>
    <button class="toolbar-btn" id="btnNew" title="新建">新建</button>
    <button class="toolbar-btn" id="btnOpen" title="打开">打开</button>
    <button class="toolbar-btn" id="btnSave" title="保存配置">保存</button>
    <button class="toolbar-btn" id="btnExportPng" title="导出图片">导出图片</button>
    <button class="toolbar-btn" id="btnExportGif" title="导出GIF">导出GIF</button>
    <button class="toolbar-btn" id="btnExportVideo" title="导出视频">导出视频</button>
    <button class="toolbar-btn" id="btnUndo" title="撤销">撤销</button>
    <button class="toolbar-btn" id="btnRedo" title="重做">重做</button>
  </div>

  <!-- 主内容区 -->
  <div class="main-content">
    <!-- 左侧控制面板 -->
    <div class="control-panel">
      <!-- 外框形状选择 -->
      <div class="panel-section">
        <h3>外框形状</h3>
        <div class="shape-grid" id="shapeGrid">
          <button class="shape-btn active" data-shape="circle">圆形</button>
          <button class="shape-btn" data-shape="polygon">多边形</button>
          <button class="shape-btn" data-shape="ellipse">椭圆</button>
          <button class="shape-btn" data-shape="star">星形</button>
          <button class="shape-btn" data-shape="flower">花瓣</button>
        </div>
      </div>

      <!-- 形状参数 -->
      <div class="panel-section">
        <h3>形状参数</h3>
        <div id="shapeParams">
          <!-- 动态生成 -->
        </div>
      </div>

      <!-- 齿轮设置 -->
      <div class="panel-section">
        <h3>齿轮设置</h3>
        <div class="slider-group">
          <label>齿轮半径 <span class="slider-value" id="gearRadiusValue">60</span></label>
          <input type="range" id="gearRadius" min="10" max="200" value="60">
        </div>
        <div class="slider-group">
          <label>笔孔距离 <span class="slider-value" id="penDistanceValue">40</span></label>
          <input type="range" id="penDistance" min="0" max="100" value="40">
        </div>
      </div>

      <!-- 画笔颜色 -->
      <div class="panel-section">
        <h3>画笔颜色</h3>
        <div class="color-palette" id="colorPalette">
          <!-- 动态生成 -->
        </div>
        <input type="color" class="color-custom" id="colorCustom" value="#FF6B6B">
        <div class="slider-group" style="margin-top: 10px;">
          <label>画笔粗细 <span class="slider-value" id="penWidthValue">2</span></label>
          <input type="range" id="penWidth" min="1" max="10" value="2">
        </div>
      </div>

      <!-- 图层列表 -->
      <div class="panel-section">
        <h3>图层</h3>
        <ul class="layer-list" id="layerList">
          <!-- 动态生成 -->
        </ul>
        <button class="add-layer-btn" id="btnAddLayer">+ 添加图层</button>
      </div>
    </div>

    <!-- 中央画布区 -->
    <div class="canvas-area">
      <div class="canvas-container">
        <canvas id="mainCanvas" width="600" height="600"></canvas>
      </div>
    </div>
  </div>

  <!-- 底部动画控制栏 -->
  <div class="animation-bar">
    <button class="anim-btn" id="btnPlay" title="播放">▶</button>
    <button class="anim-btn secondary" id="btnStop" title="停止">⏹</button>
    <div class="progress-container">
      <div class="progress-bar" id="progressBar">
        <div class="progress-fill" id="progressFill"></div>
        <div class="progress-handle" id="progressHandle" style="left: 0%;"></div>
      </div>
      <span class="progress-text" id="progressText">0%</span>
    </div>
    <select class="speed-select" id="speedSelect">
      <option value="0.25">0.25x</option>
      <option value="0.5">0.5x</option>
      <option value="1" selected>1x</option>
      <option value="2">2x</option>
      <option value="4">4x</option>
    </select>
  </div>

  <!-- 确认对话框 -->
  <div class="modal-overlay" id="modalOverlay">
    <div class="modal">
      <h2 id="modalTitle">确认</h2>
      <p id="modalMessage">确定要执行此操作吗？</p>
      <button class="modal-btn confirm" id="modalConfirm">确定</button>
      <button class="modal-btn cancel" id="modalCancel">取消</button>
    </div>
  </div>

  <!-- Toast 提示 -->
  <div class="toast" id="toast"></div>

  <!-- 隐藏的文件输入 -->
  <input type="file" id="fileInput" accept=".json" style="display:none;">

  <!-- 脚本 -->
  <script src="js/shapes.js"></script>
  <script src="js/gear.js"></script>
  <script src="js/layers.js"></script>
  <script src="js/canvas.js"></script>
  <script src="js/animation.js"></script>
  <script src="js/export.js"></script>
  <script src="js/presets.js"></script>
  <script src="js/ui.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 5: 创建 README.md**

Create `spirograph-studio/README.md`:
```markdown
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
```

- [ ] **Step 6: 验证基础结构**

Run:
```bash
ls -la spirograph-studio/
```
Expected: 显示 index.html, css/, js/, tests/, lib/, assets/ 目录

- [ ] **Step 7: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 初始化项目结构与基础UI布局"
```

---

## Task 2: 形状引擎（shapes.js）

**Files:**
- Create: `spirograph-studio/js/shapes.js`
- Create: `spirograph-studio/tests/test-shapes.js`

- [ ] **Step 1: 编写形状引擎测试**

Create `spirograph-studio/tests/test-shapes.js`:
```javascript
// 形状引擎测试 - 可在浏览器和 Node.js 中运行
(function(exports) {
  const tests = {};

  tests['CircleShape: t=0 返回 (R, 0)'] = function(assert) {
    const shape = new CircleShape({ radius: 100 });
    const p = shape.getPoint(0);
    assert.approxEqual(p.x, 100, 0.001, 'x should be 100');
    assert.approxEqual(p.y, 0, 0.001, 'y should be 0');
  };

  tests['CircleShape: t=π/2 返回 (0, R)'] = function(assert) {
    const shape = new CircleShape({ radius: 100 });
    const p = shape.getPoint(Math.PI / 2);
    assert.approxEqual(p.x, 0, 0.001, 'x should be 0');
    assert.approxEqual(p.y, 100, 0.001, 'y should be 100');
  };

  tests['CircleShape: getBoundingBox 返回正确边界'] = function(assert) {
    const shape = new CircleShape({ radius: 100 });
    const bb = shape.getBoundingBox();
    assert.approxEqual(bb.minX, -100, 0.001);
    assert.approxEqual(bb.maxX, 100, 0.001);
    assert.approxEqual(bb.minY, -100, 0.001);
    assert.approxEqual(bb.maxY, 100, 0.001);
  };

  tests['CircleShape: getPoint 返回切线方向'] = function(assert) {
    const shape = new CircleShape({ radius: 100 });
    const p = shape.getPoint(0);
    assert.notEqual(p.tangent, undefined, 'tangent should be defined');
  };

  tests['PolygonShape: 正方形 t=0 在右边中点'] = function(assert) {
    const shape = new PolygonShape({ sides: 4, radius: 100, cornerRadius: 0 });
    const p = shape.getPoint(0);
    assert.approxEqual(p.x, 100, 1, 'x should be ~100');
    assert.approxEqual(p.y, 0, 1, 'y should be ~0');
  };

  tests['PolygonShape: 三角形有3条边'] = function(assert) {
    const shape = new PolygonShape({ sides: 3, radius: 100, cornerRadius: 0 });
    // 验证闭合：t=0 和 t=2π 应该是同一点
    const p1 = shape.getPoint(0);
    const p2 = shape.getPoint(2 * Math.PI);
    assert.approxEqual(p1.x, p2.x, 1);
    assert.approxEqual(p1.y, p2.y, 1);
  };

  tests['EllipseShape: t=0 返回 (a, 0)'] = function(assert) {
    const shape = new EllipseShape({ a: 150, b: 80 });
    const p = shape.getPoint(0);
    assert.approxEqual(p.x, 150, 0.001);
    assert.approxEqual(p.y, 0, 0.001);
  };

  tests['EllipseShape: t=π/2 返回 (0, b)'] = function(assert) {
    const shape = new EllipseShape({ a: 150, b: 80 });
    const p = shape.getPoint(Math.PI / 2);
    assert.approxEqual(p.x, 0, 0.001);
    assert.approxEqual(p.y, 80, 0.001);
  };

  tests['StarShape: 5角星 t=0 在外半径'] = function(assert) {
    const shape = new StarShape({ points: 5, outerRadius: 100, innerRadius: 40 });
    const p = shape.getPoint(0);
    const dist = Math.sqrt(p.x * p.x + p.y * p.y);
    assert.approxEqual(dist, 100, 1, 'distance should be ~100');
  };

  tests['FlowerShape: 4花瓣 t=0 在最大半径'] = function(assert) {
    const shape = new FlowerShape({ petals: 4, radius: 100, depth: 0.5 });
    const p = shape.getPoint(0);
    const dist = Math.sqrt(p.x * p.x + p.y * p.y);
    assert.approxEqual(dist, 100, 1, 'distance should be ~100');
  };

  tests['ShapeFactory: 创建圆形'] = function(assert) {
    const shape = ShapeFactory.create('circle', { radius: 100 });
    assert.true(shape instanceof CircleShape, 'should be CircleShape');
  };

  tests['ShapeFactory: 创建多边形'] = function(assert) {
    const shape = ShapeFactory.create('polygon', { sides: 6, radius: 100, cornerRadius: 0 });
    assert.true(shape instanceof PolygonShape, 'should be PolygonShape');
  };

  tests['ShapeFactory: 未知类型抛出错误'] = function(assert) {
    assert.throws(function() {
      ShapeFactory.create('unknown', {});
    }, 'should throw for unknown type');
  };

  exports.testShapes = tests;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 运行测试验证失败**

由于 shapes.js 尚未创建，测试应失败。

- [ ] **Step 3: 实现形状引擎**

Create `spirograph-studio/js/shapes.js`:
```javascript
// 形状引擎 - 定义所有外框形状的参数化曲线
// 支持在 Node.js 和浏览器中运行

(function(exports) {
  'use strict';

  /**
   * 基础形状类
   * 所有形状实现 getPoint(t), getBoundingBox(), drawPath(ctx) 接口
   */
  class Shape {
    constructor(type, params) {
      this.type = type;
      this.params = params;
    }

    /**
     * 获取参数 t 对应的曲线点
     * @param {number} t - 参数，范围 [0, 2π]
     * @returns {{x: number, y: number, tangent: number}} 点坐标和切线角度
     */
    getPoint(t) {
      throw new Error('getPoint must be implemented by subclass');
    }

    /**
     * 获取形状的边界框
     * @returns {{minX: number, minY: number, maxX: number, maxY: number}}
     */
    getBoundingBox() {
      throw new Error('getBoundingBox must be implemented by subclass');
    }

    /**
     * 在 Canvas 上绘制形状轮廓
     * @param {CanvasRenderingContext2D} ctx
     */
    drawPath(ctx) {
      throw new Error('drawPath must be implemented by subclass');
    }

    /**
     * 序列化为 JSON
     */
    toJSON() {
      return { type: this.type, params: this.params };
    }
  }

  /**
   * 圆形
   * 参数: radius
   */
  class CircleShape extends Shape {
    constructor(params) {
      super('circle', params);
      this.radius = params.radius;
    }

    getPoint(t) {
      const x = this.radius * Math.cos(t);
      const y = this.radius * Math.sin(t);
      // 切线方向：对圆参数方程求导，方向为 (-sin(t), cos(t))，角度 = t + π/2
      const tangent = t + Math.PI / 2;
      return { x, y, tangent };
    }

    getBoundingBox() {
      return {
        minX: -this.radius,
        minY: -this.radius,
        maxX: this.radius,
        maxY: this.radius
      };
    }

    drawPath(ctx) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }

  /**
   * 正多边形
   * 参数: sides(边数3-12), radius(外接圆半径), cornerRadius(圆角半径)
   */
  class PolygonShape extends Shape {
    constructor(params) {
      super('polygon', params);
      this.sides = params.sides || 4;
      this.radius = params.radius || 100;
      this.cornerRadius = params.cornerRadius || 0;
    }

    getPoint(t) {
      // 将 t 映射到多边形周长上的位置
      // 每条边对应的参数范围: 2π / sides
      const sideAngle = (2 * Math.PI) / this.sides;
      const totalT = t % (2 * Math.PI);

      // 当前在哪条边上
      const sideIndex = Math.floor(totalT / sideAngle);
      const localT = (totalT % sideAngle) / sideAngle; // 0 到 1

      // 多边形顶点（从角度 0 开始，逆时针）
      // 顶点角度: i * sideAngle
      const vertexAngle = sideIndex * sideAngle;
      const nextVertexAngle = (sideIndex + 1) * sideAngle;

      const v1x = this.radius * Math.cos(vertexAngle);
      const v1y = this.radius * Math.sin(vertexAngle);
      const v2x = this.radius * Math.cos(nextVertexAngle);
      const v2y = this.radius * Math.sin(nextVertexAngle);

      // 线性插值得到边上的点
      const x = v1x + (v2x - v1x) * localT;
      const y = v1y + (v2y - v1y) * localT;

      // 切线方向：沿边的方向
      const tangent = Math.atan2(v2y - v1y, v2x - v1x);

      return { x, y, tangent };
    }

    getBoundingBox() {
      // 对于正多边形，边界框近似为外接圆
      return {
        minX: -this.radius,
        minY: -this.radius,
        maxX: this.radius,
        maxY: this.radius
      };
    }

    drawPath(ctx) {
      ctx.beginPath();
      const sideAngle = (2 * Math.PI) / this.sides;
      for (let i = 0; i <= this.sides; i++) {
        const angle = i * sideAngle;
        const x = this.radius * Math.cos(angle);
        const y = this.radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  /**
   * 椭圆
   * 参数: a(长半轴), b(短半轴)
   */
  class EllipseShape extends Shape {
    constructor(params) {
      super('ellipse', params);
      this.a = params.a || 150;
      this.b = params.b || 80;
    }

    getPoint(t) {
      const x = this.a * Math.cos(t);
      const y = this.b * Math.sin(t);
      // 切线方向：对参数方程求导 (-a*sin(t), b*cos(t))
      const tangent = Math.atan2(this.b * Math.cos(t), -this.a * Math.sin(t));
      return { x, y, tangent };
    }

    getBoundingBox() {
      return {
        minX: -this.a,
        minY: -this.b,
        maxX: this.a,
        maxY: this.b
      };
    }

    drawPath(ctx) {
      ctx.beginPath();
      ctx.ellipse(0, 0, this.a, this.b, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }

  /**
   * 星形
   * 参数: points(尖角数), outerRadius(外半径), innerRadius(内半径)
   */
  class StarShape extends Shape {
    constructor(params) {
      super('star', params);
      this.points = params.points || 5;
      this.outerRadius = params.outerRadius || 100;
      this.innerRadius = params.innerRadius || 40;
    }

    getPoint(t) {
      // 星形有 points * 2 个顶点（外内交替）
      const totalVertices = this.points * 2;
      const segmentAngle = (2 * Math.PI) / totalVertices;
      const totalT = t % (2 * Math.PI);

      const segmentIndex = Math.floor(totalT / segmentAngle);
      const localT = (totalT % segmentAngle) / segmentAngle;

      // 当前顶点和下一个顶点
      const isOuter = segmentIndex % 2 === 0;
      const currentRadius = isOuter ? this.outerRadius : this.innerRadius;
      const nextRadius = isOuter ? this.innerRadius : this.outerRadius;

      const angle1 = segmentIndex * segmentAngle;
      const angle2 = (segmentIndex + 1) * segmentAngle;

      const v1x = currentRadius * Math.cos(angle1);
      const v1y = currentRadius * Math.sin(angle1);
      const v2x = nextRadius * Math.cos(angle2);
      const v2y = nextRadius * Math.sin(angle2);

      const x = v1x + (v2x - v1x) * localT;
      const y = v1y + (v2y - v1y) * localT;

      const tangent = Math.atan2(v2y - v1y, v2x - v1x);

      return { x, y, tangent };
    }

    getBoundingBox() {
      return {
        minX: -this.outerRadius,
        minY: -this.outerRadius,
        maxX: this.outerRadius,
        maxY: this.outerRadius
      };
    }

    drawPath(ctx) {
      ctx.beginPath();
      const totalVertices = this.points * 2;
      const segmentAngle = (2 * Math.PI) / totalVertices;
      for (let i = 0; i <= totalVertices; i++) {
        const isOuter = i % 2 === 0;
        const r = isOuter ? this.outerRadius : this.innerRadius;
        const angle = i * segmentAngle;
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  /**
   * 花瓣形（玫瑰曲线变体）
   * 参数: petals(花瓣数), radius(最大半径), depth(凹陷深度0-1)
   * 公式: r = radius * (1 - depth * |sin(petals * t / 2)|)
   */
  class FlowerShape extends Shape {
    constructor(params) {
      super('flower', params);
      this.petals = params.petals || 4;
      this.radius = params.radius || 100;
      this.depth = params.depth !== undefined ? params.depth : 0.5;
    }

    getPoint(t) {
      // 玫瑰曲线变体
      const k = this.petals;
      const r = this.radius * (1 - this.depth * Math.abs(Math.sin(k * t / 2)));
      const x = r * Math.cos(t);
      const y = r * Math.sin(t);

      // 切线方向通过数值微分计算
      const dt = 0.001;
      const r2 = this.radius * (1 - this.depth * Math.abs(Math.sin(k * (t + dt) / 2)));
      const x2 = r2 * Math.cos(t + dt);
      const y2 = r2 * Math.sin(t + dt);
      const tangent = Math.atan2(y2 - y, x2 - x);

      return { x, y, tangent };
    }

    getBoundingBox() {
      return {
        minX: -this.radius,
        minY: -this.radius,
        maxX: this.radius,
        maxY: this.radius
      };
    }

    drawPath(ctx) {
      ctx.beginPath();
      const steps = 360;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * 2 * Math.PI;
        const p = this.getPoint(t);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  /**
   * 形状工厂
   */
  const ShapeFactory = {
    create(type, params) {
      switch (type) {
        case 'circle':
          return new CircleShape(params);
        case 'polygon':
          return new PolygonShape(params);
        case 'ellipse':
          return new EllipseShape(params);
        case 'star':
          return new StarShape(params);
        case 'flower':
          return new FlowerShape(params);
        default:
          throw new Error('Unknown shape type: ' + type);
      }
    },

    fromJSON(json) {
      return this.create(json.type, json.params);
    }
  };

  // 导出
  exports.Shape = Shape;
  exports.CircleShape = CircleShape;
  exports.PolygonShape = PolygonShape;
  exports.EllipseShape = EllipseShape;
  exports.StarShape = StarShape;
  exports.FlowerShape = FlowerShape;
  exports.ShapeFactory = ShapeFactory;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 4: 运行测试验证通过**

创建测试运行器后运行测试（见 Task 8），或用 Node.js 快速验证：
```bash
cd spirograph-studio && node -e "
global.window = {};
require('./js/shapes.js');
require('./tests/test-shapes.js');
const tests = global.window.testShapes;
let passed = 0, failed = 0;
for (const [name, test] of Object.entries(tests)) {
  try {
    const assert = {
      approxEqual: (a, b, eps, msg) => { if (Math.abs(a-b) > eps) throw new Error(msg + ': ' + a + ' != ' + b); },
      true: (v, msg) => { if (!v) throw new Error(msg); },
      notEqual: (a, b, msg) => { if (a === b) throw new Error(msg); },
      throws: (fn, msg) => { try { fn(); throw new Error(msg); } catch(e) { if (e.message === msg) throw e; } }
    };
    test(assert);
    console.log('PASS: ' + name);
    passed++;
  } catch(e) {
    console.log('FAIL: ' + name + ' - ' + e.message);
    failed++;
  }
}
console.log('\n' + passed + ' passed, ' + failed + ' failed');
"
```
Expected: 所有测试通过

- [ ] **Step 5: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现形状引擎（圆形/多边形/椭圆/星形/花瓣）"
```

---

## Task 3: 齿轮引擎（gear.js）

**Files:**
- Create: `spirograph-studio/js/gear.js`
- Create: `spirograph-studio/tests/test-gear.js`

- [ ] **Step 1: 编写齿轮引擎测试**

Create `spirograph-studio/tests/test-gear.js`:
```javascript
// 齿轮引擎测试
(function(exports) {
  const tests = {};

  tests['Gear: 圆形外框内摆线 t=0 起点正确'] = function(assert) {
    const shape = new CircleShape({ radius: 200 });
    const gear = new Gear({ radius: 60, penDistance: 40 });
    const path = gear.computePath(shape, 1000);
    // t=0 时，内摆线起点: x = (R-r) + d, y = 0
    const expectedX = (200 - 60) + 40;
    assert.approxEqual(path[0].x, expectedX, 1, 'start x should be (R-r)+d');
    assert.approxEqual(path[0].y, 0, 1, 'start y should be 0');
  };

  tests['Gear: 路径点数等于分辨率'] = function(assert) {
    const shape = new CircleShape({ radius: 200 });
    const gear = new Gear({ radius: 60, penDistance: 40 });
    const path = gear.computePath(shape, 500);
    assert.true(path.length === 500, 'path length should be 500, got ' + path.length);
  };

  tests['Gear: 闭合路径首尾相近'] = function(assert) {
    const shape = new CircleShape({ radius: 200 });
    const gear = new Gear({ radius: 50, penDistance: 30 });
    const path = gear.computePath(shape, 1000);
    const dx = path[0].x - path[path.length - 1].x;
    const dy = path[0].y - path[path.length - 1].y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    assert.true(dist < 5, 'path should be closed, distance = ' + dist);
  };

  tests['Gear: 计算闭合周期'] = function(assert) {
    // R=200, r=50, 比例 4/1, q=1, 周期 2π
    const period = Gear.computeClosurePeriod(200, 50);
    assert.approxEqual(period, 2 * Math.PI, 0.01, 'period should be 2π');
  };

  tests['Gear: 非整数比例闭合周期'] = function(assert) {
    // R=200, r=60, 比例 10/3, q=3, 周期 6π
    const period = Gear.computeClosurePeriod(200, 60);
    assert.approxEqual(period, 6 * Math.PI, 0.01, 'period should be 6π');
  };

  tests['Gear: getPathLength 返回正确长度'] = function(assert) {
    const shape = new CircleShape({ radius: 200 });
    const gear = new Gear({ radius: 60, penDistance: 40 });
    gear.computePath(shape, 500);
    assert.equal(gear.getPathLength(), 500, 'path length should be 500');
  };

  tests['Gear: 最大采样点限制'] = function(assert) {
    const shape = new CircleShape({ radius: 200 });
    const gear = new Gear({ radius: 7, penDistance: 3 }); // 大闭合周期
    const path = gear.computePath(shape, 10000);
    assert.true(path.length <= 10000, 'path length should be <= 10000');
  };

  exports.testGear = tests;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 实现齿轮引擎**

Create `spirograph-studio/js/gear.js`:
```javascript
// 齿轮引擎 - 根据外框形状和齿轮参数计算笔尖轨迹
(function(exports) {
  'use strict';

  /**
   * 计算最大公约数
   */
  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      [a, b] = [b, a % b];
    }
    return a;
  }

  /**
   * 计算闭合周期
   * 当 R/r = p/q（既约分数）时，图案在 2πq 后闭合
   * @param {number} R - 外框半径（或等效半径）
   * @param {number} r - 齿轮半径
   * @returns {number} 闭合周期（弧度）
   */
  function computeClosurePeriod(R, r) {
    const ratio = R / r;
    // 将比例转换为分数
    const tolerance = 1e-6;
    let bestQ = 1;
    for (let q = 1; q <= 50; q++) {
      const p = ratio * q;
      if (Math.abs(p - Math.round(p)) < tolerance) {
        bestQ = q;
        break;
      }
    }
    return 2 * Math.PI * bestQ;
  }

  /**
   * 齿轮类
   */
  class Gear {
    constructor(params) {
      this.radius = params.radius || 60;
      this.penDistance = params.penDistance || 40;
      this.penColor = params.penColor || '#FF6B6B';
      this._path = null;
      this._pathLength = 0;
    }

    /**
     * 计算笔尖轨迹
     * @param {Shape} shape - 外框形状
     * @param {number} resolution - 采样点数
     * @returns {Array<{x: number, y: number}>} 路径点数组
     */
    computePath(shape, resolution) {
      // 限制最大采样点数
      const maxPoints = 10000;
      resolution = Math.min(resolution, maxPoints);

      // 计算闭合周期
      const bb = shape.getBoundingBox();
      const equivalentR = (Math.abs(bb.maxX) + Math.abs(bb.minX)) / 2;
      const period = computeClosurePeriod(equivalentR, this.radius);

      const path = [];
      const dt = period / resolution;

      for (let i = 0; i < resolution; i++) {
        const t = i * dt;
        const point = this._computePoint(shape, t);
        path.push(point);
      }

      this._path = path;
      this._pathLength = path.length;
      return path;
    }

    /**
     * 计算单个点的位置
     * 对于圆形外框使用精确的内摆线/外摆线公式
     * 对于其他形状使用通用滚动算法
     */
    _computePoint(shape, t) {
      if (shape.type === 'circle') {
        return this._computeCirclePoint(shape, t);
      } else {
        return this._computeGenericPoint(shape, t);
      }
    }

    /**
     * 圆形外框的精确计算（内摆线公式）
     */
    _computeCirclePoint(shape, t) {
      const R = shape.radius;
      const r = this.radius;
      const d = this.penDistance;

      // 内摆线公式
      const x = (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t);
      const y = (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t);

      return { x, y };
    }

    /**
     * 通用形状的滚动计算
     * 齿轮沿形状曲线滚动，计算笔尖位置
     */
    _computeGenericPoint(shape, t) {
      const r = this.radius;
      const d = this.penDistance;

      // 获取外框上的接触点
      const contactPoint = shape.getPoint(t);

      // 齿轮中心：沿法线方向（向内）偏移 r
      // 法线方向 = 切线方向 - π/2（向内法线）
      const normalAngle = contactPoint.tangent - Math.PI / 2;
      const gearCenterX = contactPoint.x + r * Math.cos(normalAngle);
      const gearCenterY = contactPoint.y + r * Math.sin(normalAngle);

      // 计算齿轮自转角度
      // 通过数值积分计算弧长，然后除以齿轮周长得到转角
      // 简化：用参数 t 近似（对于接近圆形的形状效果较好）
      const dt = 0.001;
      const prevPoint = shape.getPoint(t - dt);
      const dx = contactPoint.x - prevPoint.x;
      const dy = contactPoint.y - prevPoint.y;
      const arcLength = Math.sqrt(dx * dx + dy * dy) / dt;
      const rotationAngle = (arcLength * t) / r;

      // 笔尖位置
      const penX = gearCenterX + d * Math.cos(rotationAngle);
      const penY = gearCenterY + d * Math.sin(rotationAngle);

      return { x: penX, y: penY };
    }

    /**
     * 获取路径长度
     */
    getPathLength() {
      return this._pathLength;
    }

    /**
     * 获取缓存的路径
     */
    getPath() {
      return this._path;
    }

    /**
     * 获取路径中指定进度的点
     */
    getPointAtProgress(progress) {
      if (!this._path || this._path.length === 0) return null;
      const index = Math.floor(progress * (this._path.length - 1));
      return this._path[index];
    }

    toJSON() {
      return {
        radius: this.radius,
        penDistance: this.penDistance,
        penColor: this.penColor
      };
    }
  }

  // 静态方法
  Gear.computeClosurePeriod = computeClosurePeriod;
  Gear.gcd = gcd;

  exports.Gear = Gear;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 3: 运行测试验证通过**

```bash
cd spirograph-studio && node -e "
global.window = {};
require('./js/shapes.js');
require('./js/gear.js');
require('./tests/test-gear.js');
const tests = global.window.testGear;
let passed = 0, failed = 0;
for (const [name, test] of Object.entries(tests)) {
  try {
    const assert = {
      approxEqual: (a, b, eps, msg) => { if (Math.abs(a-b) > eps) throw new Error(msg + ': ' + a + ' != ' + b); },
      true: (v, msg) => { if (!v) throw new Error(msg); },
      equal: (a, b, msg) => { if (a !== b) throw new Error(msg + ': ' + a + ' != ' + b); }
    };
    test(assert);
    console.log('PASS: ' + name);
    passed++;
  } catch(e) {
    console.log('FAIL: ' + name + ' - ' + e.message);
    failed++;
  }
}
console.log('\n' + passed + ' passed, ' + failed + ' failed');
"
```
Expected: 所有测试通过

- [ ] **Step 4: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现齿轮引擎与路径计算"
```

---

## Task 4: 图层管理（layers.js）

**Files:**
- Create: `spirograph-studio/js/layers.js`
- Create: `spirograph-studio/tests/test-layers.js`

- [ ] **Step 1: 编写图层管理测试**

Create `spirograph-studio/tests/test-layers.js`:
```javascript
// 图层管理测试
(function(exports) {
  const tests = {};

  tests['LayerManager: 初始状态有一个默认图层'] = function(assert) {
    const mgr = new LayerManager();
    const layers = mgr.getLayers();
    assert.equal(layers.length, 1, 'should have 1 default layer');
    assert.true(mgr.getActiveLayer() !== null, 'active layer should exist');
  };

  tests['LayerManager: 添加图层'] = function(assert) {
    const mgr = new LayerManager();
    const id = mgr.addLayer({ penColor: '#FF0000' });
    assert.equal(mgr.getLayers().length, 2, 'should have 2 layers');
    assert.equal(mgr.getActiveLayer().id, id, 'new layer should be active');
  };

  tests['LayerManager: 删除图层'] = function(assert) {
    const mgr = new LayerManager();
    const id1 = mgr.addLayer({});
    mgr.removeLayer(id1);
    assert.equal(mgr.getLayers().length, 1, 'should have 1 layer after delete');
  };

  tests['LayerManager: 不能删除最后一个图层'] = function(assert) {
    const mgr = new LayerManager();
    const layers = mgr.getLayers();
    mgr.removeLayer(layers[0].id);
    assert.equal(mgr.getLayers().length, 1, 'should still have 1 layer');
  };

  tests['LayerManager: 更新图层配置'] = function(assert) {
    const mgr = new LayerManager();
    const layer = mgr.getActiveLayer();
    mgr.updateLayer(layer.id, { penColor: '#00FF00' });
    assert.equal(mgr.getActiveLayer().penColor, '#00FF00', 'color should be updated');
  };

  tests['LayerManager: 切换可见性'] = function(assert) {
    const mgr = new LayerManager();
    const layer = mgr.getActiveLayer();
    const initial = layer.visible;
    mgr.toggleVisible(layer.id);
    assert.equal(mgr.getActiveLayer().visible, !initial, 'visibility should toggle');
  };

  tests['LayerManager: 设置活动图层'] = function(assert) {
    const mgr = new LayerManager();
    const id1 = mgr.addLayer({});
    const id2 = mgr.addLayer({});
    mgr.setActiveLayer(id1);
    assert.equal(mgr.getActiveLayer().id, id1, 'active should be id1');
  };

  tests['LayerManager: 上移图层'] = function(assert) {
    const mgr = new LayerManager();
    const id1 = mgr.addLayer({});
    mgr.moveLayer(id1, 'up');
    const layers = mgr.getLayers();
    assert.equal(layers[layers.length - 1].id, id1, 'layer should be moved up');
  };

  tests['LayerManager: 图层数量限制'] = function(assert) {
    const mgr = new LayerManager();
    for (let i = 0; i < 15; i++) {
      mgr.addLayer({});
    }
    assert.true(mgr.getLayers().length <= 10, 'should be <= 10 layers, got ' + mgr.getLayers().length);
  };

  tests['LayerManager: 序列化为JSON'] = function(assert) {
    const mgr = new LayerManager();
    const json = mgr.toJSON();
    assert.true(json.layers !== undefined, 'should have layers array');
    assert.true(json.layers.length > 0, 'should have at least 1 layer');
  };

  tests['LayerManager: 从JSON恢复'] = function(assert) {
    const mgr = new LayerManager();
    mgr.addLayer({ penColor: '#0000FF' });
    const json = mgr.toJSON();

    const mgr2 = new LayerManager();
    mgr2.fromJSON(json);
    assert.equal(mgr2.getLayers().length, json.layers.length, 'layer count should match');
  };

  exports.testLayers = tests;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 实现图层管理**

Create `spirograph-studio/js/layers.js`:
```javascript
// 图层管理 - 管理多个万花尺图层
(function(exports) {
  'use strict';

  let layerIdCounter = 0;

  function generateId() {
    return 'layer_' + (++layerIdCounter) + '_' + Date.now();
  }

  /**
   * 创建默认图层配置
   */
  function createDefaultLayer(name) {
    return {
      id: generateId(),
      name: name || '图层 1',
      visible: true,
      shapeType: 'circle',
      shapeParams: { radius: 250 },
      gearRadius: 60,
      penDistance: 40,
      penColor: '#FF6B6B',
      penWidth: 2,
      opacity: 1,
      pathPoints: [],
      animationProgress: 0
    };
  }

  class LayerManager {
    constructor() {
      this.layers = [];
      this.activeLayerId = null;
      this.maxLayers = 10;

      // 创建默认图层
      const defaultLayer = createDefaultLayer();
      this.layers.push(defaultLayer);
      this.activeLayerId = defaultLayer.id;
    }

    /**
     * 添加图层
     */
    addLayer(config) {
      if (this.layers.length >= this.maxLayers) {
        return null;
      }

      const layerNum = this.layers.length + 1;
      const layer = createDefaultLayer('图层 ' + layerNum);

      // 合并配置
      if (config) {
        Object.assign(layer, config);
      }

      this.layers.push(layer);
      this.activeLayerId = layer.id;
      return layer.id;
    }

    /**
     * 删除图层
     */
    removeLayer(id) {
      // 至少保留一个图层
      if (this.layers.length <= 1) {
        return false;
      }

      const index = this.layers.findIndex(l => l.id === id);
      if (index === -1) return false;

      this.layers.splice(index, 1);

      // 如果删除的是活动图层，切换到最后一个
      if (this.activeLayerId === id) {
        this.activeLayerId = this.layers[this.layers.length - 1].id;
      }

      return true;
    }

    /**
     * 更新图层配置
     */
    updateLayer(id, config) {
      const layer = this.getLayerById(id);
      if (!layer) return false;

      Object.assign(layer, config);
      return true;
    }

    /**
     * 移动图层顺序
     */
    moveLayer(id, direction) {
      const index = this.layers.findIndex(l => l.id === id);
      if (index === -1) return false;

      if (direction === 'up' && index < this.layers.length - 1) {
        [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        return true;
      }
      if (direction === 'down' && index > 0) {
        [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        return true;
      }
      return false;
    }

    /**
     * 切换可见性
     */
    toggleVisible(id) {
      const layer = this.getLayerById(id);
      if (!layer) return false;
      layer.visible = !layer.visible;
      return true;
    }

    /**
     * 获取所有图层
     */
    getLayers() {
      return this.layers;
    }

    /**
     * 根据 ID 获取图层
     */
    getLayerById(id) {
      return this.layers.find(l => l.id === id);
    }

    /**
     * 获取活动图层
     */
    getActiveLayer() {
      return this.getLayerById(this.activeLayerId);
    }

    /**
     * 设置活动图层
     */
    setActiveLayer(id) {
      if (this.getLayerById(id)) {
        this.activeLayerId = id;
        return true;
      }
      return false;
    }

    /**
     * 序列化为 JSON
     */
    toJSON() {
      return {
        version: '1.0',
        canvasSize: { width: 600, height: 600 },
        layers: this.layers.map(l => ({
          name: l.name,
          shapeType: l.shapeType,
          shapeParams: l.shapeParams,
          gearRadius: l.gearRadius,
          penDistance: l.penDistance,
          penColor: l.penColor,
          penWidth: l.penWidth,
          opacity: l.opacity
        }))
      };
    }

    /**
     * 从 JSON 恢复
     */
    fromJSON(json) {
      if (!json || !json.layers) return false;

      this.layers = [];
      for (const layerData of json.layers) {
        const layer = createDefaultLayer(layerData.name);
        Object.assign(layer, layerData);
        layer.id = generateId();
        this.layers.push(layer);
      }

      if (this.layers.length === 0) {
        const defaultLayer = createDefaultLayer();
        this.layers.push(defaultLayer);
      }

      this.activeLayerId = this.layers[0].id;
      return true;
    }
  }

  exports.LayerManager = LayerManager;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 3: 运行测试验证通过**

```bash
cd spirograph-studio && node -e "
global.window = {};
require('./js/layers.js');
require('./tests/test-layers.js');
const tests = global.window.testLayers;
let passed = 0, failed = 0;
for (const [name, test] of Object.entries(tests)) {
  try {
    const assert = {
      approxEqual: (a, b, eps, msg) => { if (Math.abs(a-b) > eps) throw new Error(msg + ': ' + a + ' != ' + b); },
      true: (v, msg) => { if (!v) throw new Error(msg); },
      equal: (a, b, msg) => { if (a !== b) throw new Error(msg + ': ' + a + ' != ' + b); }
    };
    test(assert);
    console.log('PASS: ' + name);
    passed++;
  } catch(e) {
    console.log('FAIL: ' + name + ' - ' + e.message);
    failed++;
  }
}
console.log('\n' + passed + ' passed, ' + failed + ' failed');
"
```
Expected: 所有测试通过

- [ ] **Step 4: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现图层管理系统"
```

---

## Task 5: Canvas 渲染引擎（canvas.js）

**Files:**
- Create: `spirograph-studio/js/canvas.js`

- [ ] **Step 1: 实现 Canvas 渲染引擎**

Create `spirograph-studio/js/canvas.js`:
```javascript
// Canvas 渲染引擎 - 管理画布、绘制路径、处理重绘
(function(exports) {
  'use strict';

  class CanvasRenderer {
    constructor(canvasElement) {
      this.canvas = canvasElement;
      this.ctx = canvasElement.getContext('2d');
      this.width = canvasElement.width;
      this.height = canvasElement.height;
      this.centerX = this.width / 2;
      this.centerY = this.height / 2;

      // 离屏画布用于图层缓存
      this.offscreenCanvas = document.createElement('canvas');
      this.offscreenCanvas.width = this.width;
      this.offscreenCanvas.height = this.height;
      this.offscreenCtx = this.offscreenCanvas.getContext('2d');
    }

    /**
     * 清空主画布
     */
    clear() {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fillRect(0, 0, this.width, this.height);
    }

    /**
     * 清空离屏画布
     */
    clearOffscreen() {
      this.offscreenCtx.clearRect(0, 0, this.width, this.height);
    }

    /**
     * 绘制外框形状轮廓（预览用）
     */
    drawShape(shape, options) {
      options = options || {};
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);
      this.ctx.strokeStyle = options.strokeStyle || 'rgba(200, 200, 200, 0.5)';
      this.ctx.lineWidth = options.lineWidth || 1;
      this.ctx.setLineDash([5, 5]);
      shape.drawPath(this.ctx);
      this.ctx.setLineDash([]);
      this.ctx.restore();
    }

    /**
     * 绘制路径片段
     * @param {Array} points - 路径点数组
     * @param {number} startIndex - 起始索引
     * @param {number} endIndex - 结束索引
     * @param {Object} style - 样式 {color, width, opacity}
     */
    drawPath(points, startIndex, endIndex, style) {
      if (!points || points.length === 0) return;
      style = style || {};

      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);
      this.ctx.strokeStyle = style.color || '#FF6B6B';
      this.ctx.lineWidth = style.width || 2;
      this.ctx.globalAlpha = style.opacity !== undefined ? style.opacity : 1;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';

      this.ctx.beginPath();
      const start = Math.max(0, Math.min(startIndex, points.length - 1));
      const end = Math.max(0, Math.min(endIndex, points.length - 1));

      this.ctx.moveTo(points[start].x, points[start].y);
      for (let i = start + 1; i <= end; i++) {
        this.ctx.lineTo(points[i].x, points[i].y);
      }
      this.ctx.stroke();

      this.ctx.restore();
    }

    /**
     * 绘制齿轮当前位置（动画时显示）
     */
    drawGear(gear, position, options) {
      options = options || {};
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);

      // 绘制齿轮圆
      this.ctx.strokeStyle = options.strokeStyle || 'rgba(108, 92, 231, 0.6)';
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.arc(position.x, position.y, gear.radius, 0, 2 * Math.PI);
      this.ctx.stroke();

      // 绘制齿轮中心
      this.ctx.fillStyle = options.strokeStyle || 'rgba(108, 92, 231, 0.6)';
      this.ctx.beginPath();
      this.ctx.arc(position.x, position.y, 3, 0, 2 * Math.PI);
      this.ctx.fill();

      this.ctx.restore();
    }

    /**
     * 渲染所有图层
     * @param {Array} layers - 图层数组
     * @param {Object} options - {showShapes: bool, activeLayerId: string}
     */
    render(layers, options) {
      options = options || {};
      this.clear();

      // 绘制每个可见图层
      for (const layer of layers) {
        if (!layer.visible) continue;
        if (!layer.pathPoints || layer.pathPoints.length === 0) continue;

        // 计算当前进度对应的结束索引
        const progress = layer.animationProgress || 0;
        const endIndex = Math.floor(progress * (layer.pathPoints.length - 1));

        if (endIndex > 0) {
          this.drawPath(layer.pathPoints, 0, endIndex, {
            color: layer.penColor,
            width: layer.penWidth,
            opacity: layer.opacity
          });
        }
      }

      // 绘制活动图层的外框预览
      if (options.showShapes !== false) {
        for (const layer of layers) {
          if (!layer.visible) continue;
          if (layer.id === options.activeLayerId || options.activeLayerId === undefined) {
            const shape = ShapeFactory.create(layer.shapeType, layer.shapeParams);
            this.drawShape(shape);
          }
        }
      }
    }

    /**
     * 导出为 Data URL
     */
    toDataURL(format, quality) {
      format = format || 'image/png';
      quality = quality || 0.92;
      return this.canvas.toDataURL(format, quality);
    }

    /**
     * 导出为 Blob
     */
    toBlob(callback, format, quality) {
      format = format || 'image/png';
      quality = quality || 0.92;
      this.canvas.toBlob(callback, format, quality);
    }

    /**
     * 捕获为视频流
     */
    captureStream(fps) {
      fps = fps || 30;
      return this.canvas.captureStream(fps);
    }
  }

  exports.CanvasRenderer = CanvasRenderer;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现 Canvas 渲染引擎"
```

---

## Task 6: 动画引擎（animation.js）

**Files:**
- Create: `spirograph-studio/js/animation.js`

- [ ] **Step 1: 实现动画引擎**

Create `spirograph-studio/js/animation.js`:
```javascript
// 动画引擎 - 控制绘画过程的动画播放
(function(exports) {
  'use strict';

  const STATE = {
    STOPPED: 'stopped',
    PLAYING: 'playing',
    PAUSED: 'paused',
    COMPLETED: 'completed'
  };

  class AnimationEngine {
    constructor() {
      this.state = STATE.STOPPED;
      this.progress = 0; // 0.0 - 1.0
      this.speed = 1; // 速度倍率
      this.basePointsPerFrame = 3; // 基础每帧绘制点数
      this.rafId = null;
      this.lastTime = 0;

      // 回调
      this.frameCallbacks = [];
      this.completeCallbacks = [];
      this.stateChangeCallbacks = [];
    }

    /**
     * 播放动画
     */
    play() {
      if (this.state === STATE.PLAYING) return;
      if (this.state === STATE.COMPLETED) {
        this.progress = 0;
      }

      this._setState(STATE.PLAYING);
      this.lastTime = performance.now();
      this._loop();
    }

    /**
     * 暂停动画
     */
    pause() {
      if (this.state !== STATE.PLAYING) return;
      this._setState(STATE.PAUSED);
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    /**
     * 停止动画并回到起点
     */
    stop() {
      this._setState(STATE.STOPPED);
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.progress = 0;
      this._notifyFrame();
    }

    /**
     * 设置速度
     */
    setSpeed(multiplier) {
      this.speed = multiplier;
    }

    /**
     * 跳转到指定进度
     */
    seek(progress) {
      this.progress = Math.max(0, Math.min(1, progress));
      this._notifyFrame();
    }

    /**
     * 获取当前进度
     */
    getProgress() {
      return this.progress;
    }

    /**
     * 获取当前状态
     */
    getState() {
      return this.state;
    }

    /**
     * 注册帧回调
     */
    onFrame(callback) {
      this.frameCallbacks.push(callback);
    }

    /**
     * 注册完成回调
     */
    onComplete(callback) {
      this.completeCallbacks.push(callback);
    }

    /**
     * 注册状态变化回调
     */
    onStateChange(callback) {
      this.stateChangeCallbacks.push(callback);
    }

    /**
     * 动画循环
     */
    _loop() {
      if (this.state !== STATE.PLAYING) return;

      const now = performance.now();
      const deltaTime = now - this.lastTime;
      this.lastTime = now;

      // 根据速度计算本帧应增加的进度
      // 假设完整动画在 1x 速度下约 5 秒完成（basePointsPerFrame * 60fps * 5s / totalPoints）
      const progressPerFrame = (this.basePointsPerFrame * this.speed) / 1000;
      this.progress += progressPerFrame;

      if (this.progress >= 1) {
        this.progress = 1;
        this._setState(STATE.COMPLETED);
        this._notifyFrame();
        this._notifyComplete();
        return;
      }

      this._notifyFrame();
      this.rafId = requestAnimationFrame(() => this._loop());
    }

    _setState(newState) {
      if (this.state === newState) return;
      this.state = newState;
      this.stateChangeCallbacks.forEach(cb => cb(newState));
    }

    _notifyFrame() {
      this.frameCallbacks.forEach(cb => cb(this.progress));
    }

    _notifyComplete() {
      this.completeCallbacks.forEach(cb => cb());
    }
  }

  exports.AnimationEngine = AnimationEngine;
  exports.AnimationState = STATE;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现动画控制引擎"
```

---

## Task 7: 导出系统（export.js）

**Files:**
- Create: `spirograph-studio/js/export.js`

- [ ] **Step 1: 实现导出系统**

Create `spirograph-studio/js/export.js`:
```javascript
// 导出系统 - 支持 PNG/JPG/JSON/GIF/WebM 导出
(function(exports) {
  'use strict';

  class ExportManager {
    constructor(canvasRenderer, layerManager, animationEngine) {
      this.renderer = canvasRenderer;
      this.layerManager = layerManager;
      this.animationEngine = animationEngine;
    }

    /**
     * 导出为图片
     */
    exportImage(format, filename) {
      format = format || 'png';
      filename = filename || 'spirograph-' + Date.now() + '.' + format;

      const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
      const quality = format === 'jpg' ? 0.92 : undefined;

      this.renderer.canvas.toBlob((blob) => {
        this._downloadBlob(blob, filename);
      }, mimeType, quality);
    }

    /**
     * 保存参数配置为 JSON
     */
    exportJSON(filename) {
      filename = filename || 'spirograph-config-' + Date.now() + '.json';
      const json = this.layerManager.toJSON();
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
      this._downloadBlob(blob, filename);
    }

    /**
     * 从 JSON 文件导入配置
     */
    importJSON(file, callback) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target.result);
          this.layerManager.fromJSON(json);
          if (callback) callback(true, json);
        } catch (err) {
          console.error('JSON import failed:', err);
          if (callback) callback(false, null);
        }
      };
      reader.readAsText(file);
    }

    /**
     * 导出为 GIF
     * 需要 gif.js 库
     */
    exportGIF(filename, options, onProgress) {
      filename = filename || 'spirograph-' + Date.now() + '.gif';
      options = options || {};
      const fps = options.fps || 20;
      const duration = options.duration || 5; // 秒

      if (typeof GIF === 'undefined') {
        console.error('gif.js library not loaded');
        return;
      }

      const gif = new GIF({
        workers: 2,
        quality: 10,
        width: this.renderer.width,
        height: this.renderer.height,
        workerScript: 'https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js'
      });

      const totalFrames = fps * duration;
      const layers = this.layerManager.getLayers();

      // 临时画布用于生成每一帧
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = this.renderer.width;
      tempCanvas.height = this.renderer.height;
      const tempCtx = tempCanvas.getContext('2d');

      for (let frame = 0; frame < totalFrames; frame++) {
        const progress = frame / (totalFrames - 1);

        // 清空临时画布
        tempCtx.fillStyle = '#FFFFFF';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

        // 绘制每个图层到当前进度
        tempCtx.save();
        tempCtx.translate(tempCanvas.width / 2, tempCanvas.height / 2);

        for (const layer of layers) {
          if (!layer.visible || !layer.pathPoints || layer.pathPoints.length === 0) continue;

          const endIndex = Math.floor(progress * (layer.pathPoints.length - 1));
          if (endIndex < 1) continue;

          tempCtx.strokeStyle = layer.penColor;
          tempCtx.lineWidth = layer.penWidth;
          tempCtx.globalAlpha = layer.opacity;
          tempCtx.lineCap = 'round';
          tempCtx.lineJoin = 'round';

          tempCtx.beginPath();
          tempCtx.moveTo(layer.pathPoints[0].x, layer.pathPoints[0].y);
          for (let i = 1; i <= endIndex; i++) {
            tempCtx.lineTo(layer.pathPoints[i].x, layer.pathPoints[i].y);
          }
          tempCtx.stroke();
        }

        tempCtx.restore();
        gif.addFrame(tempCanvas, { delay: 1000 / fps, copy: true });

        if (onProgress) onProgress(frame / totalFrames * 0.5); // 前半部分是帧生成
      }

      gif.on('progress', (p) => {
        if (onProgress) onProgress(0.5 + p * 0.5); // 后半部分是编码
      });

      gif.on('finished', (blob) => {
        this._downloadBlob(blob, filename);
        if (onProgress) onProgress(1);
      });

      gif.render();
    }

    /**
     * 导出为 WebM 视频
     */
    exportVideo(filename, options, onComplete) {
      filename = filename || 'spirograph-' + Date.now() + '.webm';
      options = options || {};
      const fps = options.fps || 30;
      const duration = options.duration || 5; // 秒

      const stream = this.renderer.captureStream(fps);
      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        this._downloadBlob(blob, filename);
        if (onComplete) onComplete();
      };

      recorder.start();

      // 播放动画
      const savedSpeed = this.animationEngine.getProgress();
      this.animationEngine.stop();
      this.animationEngine.setSpeed(1);

      const startTime = performance.now();
      const animate = () => {
        const elapsed = (performance.now() - startTime) / 1000;
        const progress = Math.min(elapsed / duration, 1);

        this.animationEngine.seek(progress);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setTimeout(() => recorder.stop(), 200);
        }
      };
      animate();
    }

    /**
     * 下载 Blob
     */
    _downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 100);
    }
  }

  exports.ExportManager = ExportManager;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现导出系统（PNG/JPG/JSON/GIF/WebM）"
```

---

## Task 8: 预设模板（presets.js）

**Files:**
- Create: `spirograph-studio/js/presets.js`

- [ ] **Step 1: 实现预设模板**

Create `spirograph-studio/js/presets.js`:
```javascript
// 预设模板 - 提供几个漂亮的预设图案
(function(exports) {
  'use strict';

  const PRESETS = [
    {
      name: '经典花朵',
      layers: [{
        shapeType: 'circle',
        shapeParams: { radius: 250 },
        gearRadius: 50,
        penDistance: 30,
        penColor: '#FF6B6B',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '五角星花',
      layers: [{
        shapeType: 'star',
        shapeParams: { points: 5, outerRadius: 250, innerRadius: 100 },
        gearRadius: 60,
        penDistance: 40,
        penColor: '#6C5CE7',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '彩虹叠加',
      layers: [
        {
          shapeType: 'circle',
          shapeParams: { radius: 250 },
          gearRadius: 75,
          penDistance: 50,
          penColor: '#FF6B6B',
          penWidth: 2,
          opacity: 0.8
        },
        {
          shapeType: 'circle',
          shapeParams: { radius: 250 },
          gearRadius: 50,
          penDistance: 35,
          penColor: '#4ECDC4',
          penWidth: 2,
          opacity: 0.8
        },
        {
          shapeType: 'circle',
          shapeParams: { radius: 250 },
          gearRadius: 30,
          penDistance: 20,
          penColor: '#FFE66D',
          penWidth: 2,
          opacity: 0.8
        }
      ]
    },
    {
      name: '椭圆花纹',
      layers: [{
        shapeType: 'ellipse',
        shapeParams: { a: 280, b: 180 },
        gearRadius: 50,
        penDistance: 35,
        penColor: '#00CEC9',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '花瓣旋涡',
      layers: [{
        shapeType: 'flower',
        shapeParams: { petals: 6, radius: 250, depth: 0.6 },
        gearRadius: 45,
        penDistance: 30,
        penColor: '#FD79A8',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '六边形万花',
      layers: [{
        shapeType: 'polygon',
        shapeParams: { sides: 6, radius: 250, cornerRadius: 0 },
        gearRadius: 55,
        penDistance: 38,
        penColor: '#FDCB6E',
        penWidth: 2,
        opacity: 1
      }]
    }
  ];

  exports.PRESETS = PRESETS;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 添加预设模板"
```

---

## Task 9: UI 交互逻辑（ui.js）

**Files:**
- Create: `spirograph-studio/js/ui.js`

- [ ] **Step 1: 实现 UI 交互逻辑**

Create `spirograph-studio/js/ui.js`:
```javascript
// UI 交互逻辑 - 处理 DOM 操作和事件绑定
(function(exports) {
  'use strict';

  // 预设色板
  const COLOR_PALETTE = [
    '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3',
    '#C7CEEA', '#FFAAA5', '#FF8C94', '#6C5CE7',
    '#00CEC9', '#FD79A8', '#FDCB6E', '#636E72'
  ];

  // 形状参数配置
  const SHAPE_PARAMS_CONFIG = {
    circle: [
      { key: 'radius', label: '半径', min: 50, max: 280, default: 250 }
    ],
    polygon: [
      { key: 'sides', label: '边数', min: 3, max: 12, default: 6 },
      { key: 'radius', label: '半径', min: 50, max: 280, default: 250 },
      { key: 'cornerRadius', label: '圆角', min: 0, max: 50, default: 0 }
    ],
    ellipse: [
      { key: 'a', label: '长半轴', min: 50, max: 280, default: 250 },
      { key: 'b', label: '短半轴', min: 50, max: 280, default: 180 }
    ],
    star: [
      { key: 'points', label: '尖角数', min: 3, max: 12, default: 5 },
      { key: 'outerRadius', label: '外半径', min: 50, max: 280, default: 250 },
      { key: 'innerRadius', label: '内半径', min: 20, max: 200, default: 100 }
    ],
    flower: [
      { key: 'petals', label: '花瓣数', min: 2, max: 12, default: 6 },
      { key: 'radius', label: '半径', min: 50, max: 280, default: 250 },
      { key: 'depth', label: '凹陷深度', min: 0, max: 1, default: 0.5, step: 0.05 }
    ]
  };

  class UIController {
    constructor(app) {
      this.app = app;
      this.elements = {};
      this._cacheElements();
      this._bindEvents();
      this._initColorPalette();
    }

    _cacheElements() {
      const ids = [
        'shapeGrid', 'shapeParams', 'gearRadius', 'gearRadiusValue',
        'penDistance', 'penDistanceValue', 'colorPalette', 'colorCustom',
        'penWidth', 'penWidthValue', 'layerList', 'btnAddLayer',
        'btnPlay', 'btnStop', 'progressBar', 'progressFill',
        'progressHandle', 'progressText', 'speedSelect',
        'btnNew', 'btnOpen', 'btnSave', 'btnExportPng', 'btnExportGif',
        'btnExportVideo', 'btnUndo', 'btnRedo',
        'modalOverlay', 'modalTitle', 'modalMessage', 'modalConfirm', 'modalCancel',
        'toast', 'fileInput'
      ];

      for (const id of ids) {
        this.elements[id] = document.getElementById(id);
      }
    }

    _bindEvents() {
      // 形状选择
      this.elements.shapeGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.shape-btn');
        if (!btn) return;
        const shapeType = btn.dataset.shape;
        this.app.setShapeType(shapeType);
      });

      // 齿轮半径
      this.elements.gearRadius.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        this.elements.gearRadiusValue.textContent = val;
        this.app.setGearRadius(val);
      });

      // 笔孔距离
      this.elements.penDistance.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        this.elements.penDistanceValue.textContent = val;
        this.app.setPenDistance(val);
      });

      // 画笔粗细
      this.elements.penWidth.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        this.elements.penWidthValue.textContent = val;
        this.app.setPenWidth(val);
      });

      // 自定义颜色
      this.elements.colorCustom.addEventListener('input', (e) => {
        this.app.setPenColor(e.target.value);
        this._updateActiveSwatch(null);
      });

      // 添加图层
      this.elements.btnAddLayer.addEventListener('click', () => {
        this.app.addLayer();
      });

      // 动画控制
      this.elements.btnPlay.addEventListener('click', () => {
        this.app.togglePlay();
      });

      this.elements.btnStop.addEventListener('click', () => {
        this.app.stopAnimation();
      });

      // 进度条
      this._bindProgressBar();

      // 速度选择
      this.elements.speedSelect.addEventListener('change', (e) => {
        this.app.setAnimationSpeed(parseFloat(e.target.value));
      });

      // 工具栏按钮
      this.elements.btnNew.addEventListener('click', () => this.app.newProject());
      this.elements.btnOpen.addEventListener('click', () => this.elements.fileInput.click());
      this.elements.btnSave.addEventListener('click', () => this.app.saveConfig());
      this.elements.btnExportPng.addEventListener('click', () => this.app.exportImage('png'));
      this.elements.btnExportGif.addEventListener('click', () => this.app.exportGIF());
      this.elements.btnExportVideo.addEventListener('click', () => this.app.exportVideo());

      this.elements.btnUndo.addEventListener('click', () => this.app.undo());
      this.elements.btnRedo.addEventListener('click', () => this.app.redo());

      // 文件输入
      this.elements.fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) {
          this.app.loadConfig(e.target.files[0]);
          e.target.value = '';
        }
      });

      // 模态框
      this.elements.modalCancel.addEventListener('click', () => this._hideModal());
      this.elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === this.elements.modalOverlay) this._hideModal();
      });
    }

    _bindProgressBar() {
      const bar = this.elements.progressBar;
      let isDragging = false;

      const seek = (e) => {
        const rect = bar.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const progress = Math.max(0, Math.min(1, x / rect.width));
        this.app.seekAnimation(progress);
      };

      bar.addEventListener('mousedown', (e) => {
        isDragging = true;
        seek(e);
      });

      document.addEventListener('mousemove', (e) => {
        if (isDragging) seek(e);
      });

      document.addEventListener('mouseup', () => {
        isDragging = false;
      });
    }

    _initColorPalette() {
      const container = this.elements.colorPalette;
      container.innerHTML = '';
      for (const color of COLOR_PALETTE) {
        const swatch = document.createElement('div');
        swatch.className = 'color-swatch';
        swatch.style.backgroundColor = color;
        swatch.dataset.color = color;
        swatch.addEventListener('click', () => {
          this.app.setPenColor(color);
          this._updateActiveSwatch(color);
          this.elements.colorCustom.value = color;
        });
        container.appendChild(swatch);
      }
      // 默认选中第一个
      this._updateActiveSwatch(COLOR_PALETTE[0]);
    }

    _updateActiveSwatch(color) {
      const swatches = this.elements.colorPalette.querySelectorAll('.color-swatch');
      swatches.forEach(s => {
        s.classList.toggle('active', s.dataset.color === color);
      });
    }

    /**
     * 更新形状参数面板
     */
    updateShapeParams(shapeType, params) {
      const container = this.elements.shapeParams;
      container.innerHTML = '';

      const config = SHAPE_PARAMS_CONFIG[shapeType];
      if (!config) return;

      for (const param of config) {
        const group = document.createElement('div');
        group.className = 'slider-group';

        const label = document.createElement('label');
        const valueSpan = document.createElement('span');
        valueSpan.className = 'slider-value';
        valueSpan.textContent = params[param.key] !== undefined ? params[param.key] : param.default;
        label.innerHTML = param.label + ' ';
        label.appendChild(valueSpan);

        const input = document.createElement('input');
        input.type = 'range';
        input.min = param.min;
        input.max = param.max;
        input.value = params[param.key] !== undefined ? params[param.key] : param.default;
        if (param.step) input.step = param.step;

        input.addEventListener('input', (e) => {
          const val = param.step ? parseFloat(e.target.value) : parseInt(e.target.value);
          valueSpan.textContent = val;
          this.app.setShapeParam(param.key, val);
        });

        group.appendChild(label);
        group.appendChild(input);
        container.appendChild(group);
      }
    }

    /**
     * 更新形状选择按钮高亮
     */
    updateShapeSelection(shapeType) {
      const buttons = this.elements.shapeGrid.querySelectorAll('.shape-btn');
      buttons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.shape === shapeType);
      });
    }

    /**
     * 更新齿轮和笔孔滑块
     */
    updateGearControls(gearRadius, penDistance) {
      this.elements.gearRadius.value = gearRadius;
      this.elements.gearRadiusValue.textContent = gearRadius;
      this.elements.penDistance.value = penDistance;
      this.elements.penDistanceValue.textContent = penDistance;
    }

    /**
     * 更新颜色选择
     */
    updateColorSelection(color) {
      this.elements.colorCustom.value = color;
      this._updateActiveSwatch(color);
    }

    /**
     * 更新画笔粗细
     */
    updatePenWidth(width) {
      this.elements.penWidth.value = width;
      this.elements.penWidthValue.textContent = width;
    }

    /**
     * 更新图层列表
     */
    updateLayerList(layers, activeLayerId) {
      const list = this.elements.layerList;
      list.innerHTML = '';

      layers.forEach((layer, index) => {
        const item = document.createElement('li');
        item.className = 'layer-item';
        if (layer.id === activeLayerId) item.classList.add('active');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = layer.visible;
        checkbox.addEventListener('change', () => {
          this.app.toggleLayerVisible(layer.id);
        });

        const name = document.createElement('span');
        name.className = 'layer-name';
        name.textContent = layer.name;

        const colorDot = document.createElement('span');
        colorDot.style.cssText = 'display:inline-block;width:12px;height:12px;border-radius:50%;background:' + layer.penColor + ';margin-right:8px;';

        const upBtn = document.createElement('button');
        upBtn.className = 'layer-btn';
        upBtn.textContent = '↑';
        upBtn.title = '上移';
        upBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.app.moveLayer(layer.id, 'up');
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'layer-btn';
        delBtn.textContent = '✕';
        delBtn.title = '删除';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.app.removeLayer(layer.id);
        });

        item.appendChild(checkbox);
        item.appendChild(colorDot);
        item.appendChild(name);
        item.appendChild(upBtn);
        item.appendChild(delBtn);

        item.addEventListener('click', () => {
          this.app.setActiveLayer(layer.id);
        });

        list.appendChild(item);
      });
    }

    /**
     * 更新动画进度
     */
    updateProgress(progress) {
      const percent = Math.round(progress * 100);
      this.elements.progressFill.style.width = percent + '%';
      this.elements.progressHandle.style.left = percent + '%';
      this.elements.progressText.textContent = percent + '%';
    }

    /**
     * 更新播放按钮状态
     */
    updatePlayButton(state) {
      if (state === 'playing') {
        this.elements.btnPlay.textContent = '⏸';
      } else {
        this.elements.btnPlay.textContent = '▶';
      }
    }

    /**
     * 显示 Toast 提示
     */
    showToast(message, duration) {
      duration = duration || 2000;
      const toast = this.elements.toast;
      toast.textContent = message;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), duration);
    }

    /**
     * 显示确认对话框
     */
    showConfirm(title, message, onConfirm) {
      this.elements.modalTitle.textContent = title;
      this.elements.modalMessage.textContent = message;
      this.elements.modalOverlay.classList.add('active');

      const confirmBtn = this.elements.modalConfirm;
      const newBtn = confirmBtn.cloneNode(true);
      confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
      this.elements.modalConfirm = newBtn;

      newBtn.addEventListener('click', () => {
        this._hideModal();
        if (onConfirm) onConfirm();
      });
    }

    _hideModal() {
      this.elements.modalOverlay.classList.remove('active');
    }
  }

  exports.UIController = UIController;
  exports.COLOR_PALETTE = COLOR_PALETTE;
  exports.SHAPE_PARAMS_CONFIG = SHAPE_PARAMS_CONFIG;
})(typeof exports !== 'undefined' ? exports : window);
```

- [ ] **Step 2: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现 UI 交互逻辑"
```

---

## Task 10: 主应用控制器（app.js）

**Files:**
- Create: `spirograph-studio/js/app.js`

- [ ] **Step 1: 实现主应用控制器**

Create `spirograph-studio/js/app.js`:
```javascript
// 主应用控制器 - 协调所有模块
(function() {
  'use strict';

  class SpirographApp {
    constructor() {
      // 初始化各模块
      this.canvas = document.getElementById('mainCanvas');
      this.renderer = new CanvasRenderer(this.canvas);
      this.layerManager = new LayerManager();
      this.animationEngine = new AnimationEngine();
      this.exportManager = new ExportManager(this.renderer, this.layerManager, this.animationEngine);
      this.ui = new UIController(this);

      // 历史记录（撤销/重做）
      this.history = [];
      this.historyIndex = -1;
      this.maxHistory = 50;

      // 初始化
      this._init();
    }

    _init() {
      // 计算初始路径
      this._recomputeActiveLayerPath();

      // 同步 UI
      this._syncUI();

      // 绑定动画回调
      this.animationEngine.onFrame((progress) => {
        const layer = this.layerManager.getActiveLayer();
        if (layer) {
          layer.animationProgress = progress;
        }
        this._render();
        this.ui.updateProgress(progress);
      });

      this.animationEngine.onStateChange((state) => {
        this.ui.updatePlayButton(state);
      });

      this.animationEngine.onComplete(() => {
        this.ui.showToast('绘制完成！');
      });

      // 保存初始状态
      this._saveHistory();

      // 初始渲染
      this._render();
    }

    /**
     * 重新计算活动图层的路径
     */
    _recomputeActiveLayerPath() {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;

      const shape = ShapeFactory.create(layer.shapeType, layer.shapeParams);
      const gear = new Gear({
        radius: layer.gearRadius,
        penDistance: layer.penDistance,
        penColor: layer.penColor
      });

      layer.pathPoints = gear.computePath(shape, 1000);
      layer.animationProgress = 0;
    }

    /**
     * 渲染画布
     */
    _render() {
      const layers = this.layerManager.getLayers();
      const activeLayer = this.layerManager.getActiveLayer();
      this.renderer.render(layers, {
        showShapes: true,
        activeLayerId: activeLayer ? activeLayer.id : null
      });
    }

    /**
     * 同步 UI 状态
     */
    _syncUI() {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;

      this.ui.updateShapeSelection(layer.shapeType);
      this.ui.updateShapeParams(layer.shapeType, layer.shapeParams);
      this.ui.updateGearControls(layer.gearRadius, layer.penDistance);
      this.ui.updateColorSelection(layer.penColor);
      this.ui.updatePenWidth(layer.penWidth);
      this.ui.updateLayerList(this.layerManager.getLayers(), this.layerManager.activeLayerId);
      this.ui.updateProgress(layer.animationProgress || 0);
    }

    // ===== 形状操作 =====

    setShapeType(type) {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;

      layer.shapeType = type;

      // 设置默认参数
      const config = SHAPE_PARAMS_CONFIG[type];
      const newParams = {};
      for (const param of config) {
        newParams[param.key] = param.default;
      }
      layer.shapeParams = newParams;

      this._recomputeActiveLayerPath();
      this._syncUI();
      this._render();
      this._saveHistory();
    }

    setShapeParam(key, value) {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;

      layer.shapeParams[key] = value;
      this._recomputeActiveLayerPath();
      this._render();
      this._saveHistory();
    }

    // ===== 齿轮操作 =====

    setGearRadius(radius) {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;
      layer.gearRadius = radius;
      this._recomputeActiveLayerPath();
      this._render();
    }

    setPenDistance(distance) {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;
      layer.penDistance = distance;
      this._recomputeActiveLayerPath();
      this._render();
    }

    // ===== 画笔操作 =====

    setPenColor(color) {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;
      layer.penColor = color;
      this._render();
      this.ui.updateLayerList(this.layerManager.getLayers(), this.layerManager.activeLayerId);
    }

    setPenWidth(width) {
      const layer = this.layerManager.getActiveLayer();
      if (!layer) return;
      layer.penWidth = width;
      this._render();
    }

    // ===== 图层操作 =====

    addLayer() {
      const id = this.layerManager.addLayer();
      if (!id) {
        this.ui.showToast('最多只能有 10 个图层');
        return;
      }
      this._recomputeActiveLayerPath();
      this._syncUI();
      this._render();
      this._saveHistory();
      this.ui.showToast('已添加新图层');
    }

    removeLayer(id) {
      this.ui.showConfirm('删除图层', '确定要删除这个图层吗？', () => {
        this.layerManager.removeLayer(id);
        this._recomputeActiveLayerPath();
        this._syncUI();
        this._render();
        this._saveHistory();
      });
    }

    setActiveLayer(id) {
      this.layerManager.setActiveLayer(id);
      this._syncUI();
      this._render();
    }

    toggleLayerVisible(id) {
      this.layerManager.toggleVisible(id);
      this._render();
      this.ui.updateLayerList(this.layerManager.getLayers(), this.layerManager.activeLayerId);
    }

    moveLayer(id, direction) {
      this.layerManager.moveLayer(id, direction);
      this._syncUI();
      this._render();
    }

    // ===== 动画操作 =====

    togglePlay() {
      const state = this.animationEngine.getState();
      if (state === 'playing') {
        this.animationEngine.pause();
      } else {
        this.animationEngine.play();
      }
    }

    stopAnimation() {
      this.animationEngine.stop();
      const layer = this.layerManager.getActiveLayer();
      if (layer) layer.animationProgress = 0;
      this._render();
    }

    seekAnimation(progress) {
      this.animationEngine.seek(progress);
      const layer = this.layerManager.getActiveLayer();
      if (layer) layer.animationProgress = progress;
      this._render();
    }

    setAnimationSpeed(speed) {
      this.animationEngine.setSpeed(speed);
    }

    // ===== 导出操作 =====

    exportImage(format) {
      // 先完成渲染（进度100%）
      const layers = this.layerManager.getLayers();
      const wasPlaying = this.animationEngine.getState() === 'playing';
      if (wasPlaying) this.animationEngine.pause();

      // 临时设置所有可见图层为完成状态
      const savedProgress = layers.map(l => l.animationProgress);
      layers.forEach(l => { if (l.visible) l.animationProgress = 1; });
      this._render();

      this.exportManager.exportImage(format);

      // 恢复
      layers.forEach((l, i) => l.animationProgress = savedProgress[i]);
      this._render();
      this.ui.showToast('图片已导出');
    }

    saveConfig() {
      this.exportManager.exportJSON();
      this.ui.showToast('配置已保存');
    }

    loadConfig(file) {
      this.exportManager.importJSON(file, (success) => {
        if (success) {
          this._recomputeActiveLayerPath();
          this._syncUI();
          this._render();
          this._saveHistory();
          this.ui.showToast('配置已加载');
        } else {
          this.ui.showToast('加载失败：文件格式错误');
        }
      });
    }

    exportGIF() {
      this.ui.showToast('正在生成 GIF，请稍候...');

      // 临时设置所有图层为完成状态用于生成
      const layers = this.layerManager.getLayers();
      const savedProgress = layers.map(l => l.animationProgress);

      this.exportManager.exportGIF(null, { fps: 20, duration: 4 }, (progress) => {
        if (progress >= 1) {
          layers.forEach((l, i) => l.animationProgress = savedProgress[i]);
          this._render();
          this.ui.showToast('GIF 已导出');
        }
      });
    }

    exportVideo() {
      this.ui.showToast('正在录制视频...');

      this.exportManager.exportVideo(null, { fps: 30, duration: 5 }, () => {
        this.ui.showToast('视频已导出');
      });
    }

    // ===== 项目操作 =====

    newProject() {
      this.ui.showConfirm('新建项目', '确定要新建项目吗？当前作品将丢失。', () => {
        this.layerManager = new LayerManager();
        this.exportManager.layerManager = this.layerManager;
        this._recomputeActiveLayerPath();
        this._syncUI();
        this._render();
        this.history = [];
        this.historyIndex = -1;
        this._saveHistory();
        this.ui.showToast('已新建项目');
      });
    }

    // ===== 撤销/重做 =====

    _saveHistory() {
      // 截断未来历史
      this.history = this.history.slice(0, this.historyIndex + 1);

      // 保存当前状态
      const state = JSON.parse(JSON.stringify(this.layerManager.toJSON()));
      this.history.push(state);

      // 限制历史长度
      if (this.history.length > this.maxHistory) {
        this.history.shift();
      } else {
        this.historyIndex++;
      }
    }

    undo() {
      if (this.historyIndex <= 0) {
        this.ui.showToast('没有可撤销的操作');
        return;
      }
      this.historyIndex--;
      this.layerManager.fromJSON(this.history[this.historyIndex]);
      this._recomputeActiveLayerPath();
      this._syncUI();
      this._render();
      this.ui.showToast('已撤销');
    }

    redo() {
      if (this.historyIndex >= this.history.length - 1) {
        this.ui.showToast('没有可重做的操作');
        return;
      }
      this.historyIndex++;
      this.layerManager.fromJSON(this.history[this.historyIndex]);
      this._recomputeActiveLayerPath();
      this._syncUI();
      this._render();
      this.ui.showToast('已重做');
    }
  }

  // 启动应用
  document.addEventListener('DOMContentLoaded', () => {
    window.app = new SpirographApp();
  });
})();
```

- [ ] **Step 2: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "feat: 实现主应用控制器"
```

---

## Task 11: 测试运行器与集成测试

**Files:**
- Create: `spirograph-studio/tests/test-runner.html`
- Create: `spirograph-studio/tests/test-integration.html`

- [ ] **Step 1: 创建浏览器测试运行器**

Create `spirograph-studio/tests/test-runner.html`:
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>万花尺画板 - 单元测试</title>
  <style>
    body {
      font-family: monospace;
      padding: 20px;
      background: #1e1e1e;
      color: #d4d4d4;
    }
    h1 { color: #4ECDC4; }
    .test-result {
      padding: 4px 8px;
      margin: 2px 0;
      border-radius: 4px;
    }
    .pass { background: rgba(0, 184, 148, 0.2); color: #00B894; }
    .fail { background: rgba(255, 107, 107, 0.2); color: #FF6B6B; }
    .summary {
      margin-top: 20px;
      padding: 12px;
      border-radius: 8px;
      font-size: 18px;
      font-weight: bold;
    }
    .summary.all-pass { background: rgba(0, 184, 148, 0.2); color: #00B894; }
    .summary.has-fail { background: rgba(255, 107, 107, 0.2); color: #FF6B6B; }
  </style>
</head>
<body>
  <h1>万花尺画板 - 单元测试</h1>
  <div id="results"></div>
  <div id="summary" class="summary"></div>

  <!-- 被测模块 -->
  <script src="../js/shapes.js"></script>
  <script src="../js/gear.js"></script>
  <script src="../js/layers.js"></script>

  <!-- 测试文件 -->
  <script src="test-shapes.js"></script>
  <script src="test-gear.js"></script>
  <script src="test-layers.js"></script>

  <script>
    // 简单断言工具
    function createAssert() {
      return {
        approxEqual: function(a, b, eps, msg) {
          if (Math.abs(a - b) > eps) {
            throw new Error((msg || 'approxEqual failed') + ': ' + a + ' != ' + b);
          }
        },
        equal: function(a, b, msg) {
          if (a !== b) {
            throw new Error((msg || 'equal failed') + ': ' + a + ' !== ' + b);
          }
        },
        true: function(v, msg) {
          if (!v) throw new Error(msg || 'expected true');
        },
        false: function(v, msg) {
          if (v) throw new Error(msg || 'expected false');
        },
        notEqual: function(a, b, msg) {
          if (a === b) throw new Error(msg || 'expected not equal');
        },
        throws: function(fn, msg) {
          try {
            fn();
            throw new Error(msg || 'expected throw');
          } catch(e) {
            if (e.message === msg || e.message === 'expected throw') throw e;
          }
        }
      };
    }

    // 运行所有测试
    function runTests() {
      const results = document.getElementById('results');
      const summary = document.getElementById('summary');
      let passed = 0, failed = 0;

      const testSuites = [
        { name: '形状引擎', tests: window.testShapes },
        { name: '齿轮引擎', tests: window.testGear },
        { name: '图层管理', tests: window.testLayers }
      ];

      for (const suite of testSuites) {
        const suiteTitle = document.createElement('h2');
        suiteTitle.textContent = '📋 ' + suite.name;
        suiteTitle.style.color = '#FFE66D';
        suiteTitle.style.marginTop = '20px';
        results.appendChild(suiteTitle);

        for (const [testName, testFn] of Object.entries(suite.tests)) {
          const result = document.createElement('div');
          result.className = 'test-result';
          try {
            testFn(createAssert());
            result.classList.add('pass');
            result.textContent = '✓ ' + testName;
            passed++;
          } catch(e) {
            result.classList.add('fail');
            result.textContent = '✗ ' + testName + ' — ' + e.message;
            failed++;
          }
          results.appendChild(result);
        }
      }

      summary.textContent = '总计: ' + (passed + failed) + ' | 通过: ' + passed + ' | 失败: ' + failed;
      summary.classList.add(failed === 0 ? 'all-pass' : 'has-fail');
    }

    runTests();
  </script>
</body>
</html>
```

- [ ] **Step 2: 创建集成测试页面**

Create `spirograph-studio/tests/test-integration.html`:
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>万花尺画板 - 集成测试</title>
  <style>
    body { font-family: sans-serif; padding: 20px; background: #f8f9fa; }
    h1 { color: #6C5CE7; }
    .test-section {
      background: white;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.08);
    }
    .test-section h2 { margin-bottom: 10px; color: #2D3436; }
    .test-canvas {
      border: 1px solid #DFE6E9;
      border-radius: 8px;
      display: block;
      margin: 10px 0;
    }
    .status {
      padding: 6px 12px;
      border-radius: 6px;
      display: inline-block;
      font-size: 14px;
      margin: 4px 0;
    }
    .status.pass { background: #d4edda; color: #155724; }
    .status.fail { background: #f8d7da; color: #721c24; }
    button {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      background: #6C5CE7;
      color: white;
      cursor: pointer;
      margin: 4px;
    }
  </style>
</head>
<body>
  <h1>万花尺画板 - 集成测试</h1>

  <div class="test-section">
    <h2>1. 形状渲染测试</h2>
    <p>验证所有形状能正确绘制到 Canvas</p>
    <canvas id="testCanvas1" class="test-canvas" width="300" height="300"></canvas>
    <div id="status1"></div>
  </div>

  <div class="test-section">
    <h2>2. 齿轮路径计算测试</h2>
    <p>验证齿轮路径能正确计算并绘制</p>
    <canvas id="testCanvas2" class="test-canvas" width="300" height="300"></canvas>
    <div id="status2"></div>
  </div>

  <div class="test-section">
    <h2>3. 多图层叠加测试</h2>
    <p>验证多图层能正确叠加渲染</p>
    <canvas id="testCanvas3" class="test-canvas" width="300" height="300"></canvas>
    <div id="status3"></div>
  </div>

  <div class="test-section">
    <h2>4. 动画进度测试</h2>
    <p>验证不同进度的路径绘制</p>
    <canvas id="testCanvas4" class="test-canvas" width="300" height="300"></canvas>
    <div id="status4"></div>
    <button onclick="testAnimationProgress(0)">0%</button>
    <button onclick="testAnimationProgress(0.25)">25%</button>
    <button onclick="testAnimationProgress(0.5)">50%</button>
    <button onclick="testAnimationProgress(0.75)">75%</button>
    <button onclick="testAnimationProgress(1)">100%</button>
  </div>

  <div class="test-section">
    <h2>5. 所有形状齿轮路径测试</h2>
    <p>验证每种形状都能产生有效路径</p>
    <canvas id="testCanvas5" class="test-canvas" width="300" height="300"></canvas>
    <div id="status5"></div>
  </div>

  <script src="../js/shapes.js"></script>
  <script src="../js/gear.js"></script>
  <script src="../js/layers.js"></script>
  <script src="../js/canvas.js"></script>

  <script>
    function setStatus(id, passed, message) {
      const el = document.getElementById(id);
      el.className = 'status ' + (passed ? 'pass' : 'fail');
      el.textContent = (passed ? '✓ 通过' : '✗ 失败') + ': ' + message;
    }

    // 测试 1: 形状渲染
    function testShapeRendering() {
      const canvas = document.getElementById('testCanvas1');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 300, 300);

      const shapes = [
        { type: 'circle', params: { radius: 120 }, x: 75, y: 75 },
        { type: 'polygon', params: { sides: 6, radius: 120, cornerRadius: 0 }, x: 225, y: 75 },
        { type: 'ellipse', params: { a: 120, b: 80 }, x: 75, y: 225 },
        { type: 'star', params: { points: 5, outerRadius: 120, innerRadius: 50 }, x: 225, y: 225 }
      ];

      let allOk = true;
      for (const s of shapes) {
        try {
          const shape = ShapeFactory.create(s.type, s.params);
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.strokeStyle = '#6C5CE7';
          ctx.lineWidth = 2;
          shape.drawPath(ctx);
          ctx.restore();
        } catch(e) {
          allOk = false;
          setStatus('status1', false, s.type + ' 渲染失败: ' + e.message);
          return;
        }
      }
      setStatus('status1', allOk, '所有形状渲染成功');
    }

    // 测试 2: 齿轮路径
    function testGearPath() {
      const canvas = document.getElementById('testCanvas2');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 300, 300);

      try {
        const shape = ShapeFactory.create('circle', { radius: 120 });
        const gear = new Gear({ radius: 35, penDistance: 25, penColor: '#FF6B6B' });
        const path = gear.computePath(shape, 500);

        if (!path || path.length !== 500) {
          setStatus('status2', false, '路径点数不正确: ' + (path ? path.length : 0));
          return;
        }

        ctx.save();
        ctx.translate(150, 150);
        ctx.strokeStyle = '#FF6B6B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
        ctx.restore();

        setStatus('status2', true, '路径计算成功，共 ' + path.length + ' 个点');
      } catch(e) {
        setStatus('status2', false, e.message);
      }
    }

    // 测试 3: 多图层叠加
    function testMultiLayer() {
      const canvas = document.getElementById('testCanvas3');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 300, 300);

      try {
        const layers = [
          { shapeType: 'circle', shapeParams: { radius: 120 }, gearRadius: 40, penDistance: 30, penColor: '#FF6B6B', penWidth: 1.5, opacity: 0.7, visible: true, animationProgress: 1 },
          { shapeType: 'circle', shapeParams: { radius: 120 }, gearRadius: 25, penDistance: 18, penColor: '#4ECDC4', penWidth: 1.5, opacity: 0.7, visible: true, animationProgress: 1 },
          { shapeType: 'circle', shapeParams: { radius: 120 }, gearRadius: 60, penDistance: 40, penColor: '#FFE66D', penWidth: 1.5, opacity: 0.7, visible: true, animationProgress: 1 }
        ];

        // 计算路径
        for (const layer of layers) {
          const shape = ShapeFactory.create(layer.shapeType, layer.shapeParams);
          const gear = new Gear({ radius: layer.gearRadius, penDistance: layer.penDistance });
          layer.pathPoints = gear.computePath(shape, 500);
        }

        ctx.save();
        ctx.translate(150, 150);
        for (const layer of layers) {
          ctx.strokeStyle = layer.penColor;
          ctx.lineWidth = layer.penWidth;
          ctx.globalAlpha = layer.opacity;
          ctx.beginPath();
          ctx.moveTo(layer.pathPoints[0].x, layer.pathPoints[0].y);
          for (let i = 1; i < layer.pathPoints.length; i++) {
            ctx.lineTo(layer.pathPoints[i].x, layer.pathPoints[i].y);
          }
          ctx.stroke();
        }
        ctx.restore();

        setStatus('status3', true, '3 个图层叠加渲染成功');
      } catch(e) {
        setStatus('status3', false, e.message);
      }
    }

    // 测试 4: 动画进度
    function testAnimationProgress(progress) {
      const canvas = document.getElementById('testCanvas4');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 300, 300);

      try {
        const shape = ShapeFactory.create('circle', { radius: 120 });
        const gear = new Gear({ radius: 35, penDistance: 25, penColor: '#6C5CE7' });
        const path = gear.computePath(shape, 500);

        const endIndex = Math.floor(progress * (path.length - 1));

        ctx.save();
        ctx.translate(150, 150);
        ctx.strokeStyle = '#6C5CE7';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i <= endIndex; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
        ctx.restore();

        setStatus('status4', true, '进度 ' + Math.round(progress * 100) + '% 绘制了 ' + endIndex + ' 个点');
      } catch(e) {
        setStatus('status4', false, e.message);
      }
    }

    // 测试 5: 所有形状齿轮路径
    function testAllShapeGears() {
      const canvas = document.getElementById('testCanvas5');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 300, 300);

      const testCases = [
        { type: 'circle', params: { radius: 120 }, color: '#FF6B6B', x: 75, y: 75 },
        { type: 'polygon', params: { sides: 6, radius: 120, cornerRadius: 0 }, color: '#4ECDC4', x: 225, y: 75 },
        { type: 'ellipse', params: { a: 120, b: 80 }, color: '#FFE66D', x: 75, y: 225 },
        { type: 'star', params: { points: 5, outerRadius: 120, innerRadius: 50 }, color: '#FD79A8', x: 225, y: 225 }
      ];

      let allOk = true;
      let messages = [];

      for (const tc of testCases) {
        try {
          const shape = ShapeFactory.create(tc.type, tc.params);
          const gear = new Gear({ radius: 30, penDistance: 20, penColor: tc.color });
          const path = gear.computePath(shape, 300);

          if (!path || path.length === 0) {
            allOk = false;
            messages.push(tc.type + ' 路径为空');
            continue;
          }

          // 检查路径是否在合理范围内
          let inBounds = true;
          for (const p of path) {
            if (Math.abs(p.x) > 300 || Math.abs(p.y) > 300) {
              inBounds = false;
              break;
            }
          }

          ctx.save();
          ctx.translate(tc.x, tc.y);
          ctx.strokeStyle = tc.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(path[0].x, path[0].y);
          for (let i = 1; i < path.length; i++) {
            ctx.lineTo(path[i].x, path[i].y);
          }
          ctx.stroke();
          ctx.restore();

          messages.push(tc.type + '(' + path.length + '点' + (inBounds ? ', 范围正常' : ', 超出范围') + ')');
        } catch(e) {
          allOk = false;
          messages.push(tc.type + ' 失败: ' + e.message);
        }
      }

      setStatus('status5', allOk, messages.join(', '));
    }

    // 运行所有测试
    testShapeRendering();
    testGearPath();
    testMultiLayer();
    testAnimationProgress(0.5);
    testAllShapeGears();
  </script>
</body>
</html>
```

- [ ] **Step 3: 运行 Node.js 单元测试**

```bash
cd spirograph-studio && node -e "
global.window = {};
global.document = { createElement: () => ({ getContext: () => ({}) }) };
require('./js/shapes.js');
require('./js/gear.js');
require('./js/layers.js');
require('./tests/test-shapes.js');
require('./tests/test-gear.js');
require('./tests/test-layers.js');

let passed = 0, failed = 0;
const suites = [
  { name: '形状引擎', tests: global.window.testShapes },
  { name: '齿轮引擎', tests: global.window.testGear },
  { name: '图层管理', tests: global.window.testLayers }
];

for (const suite of suites) {
  console.log('\n=== ' + suite.name + ' ===');
  for (const [testName, testFn] of Object.entries(suite.tests)) {
    try {
      const assert = {
        approxEqual: (a, b, eps, msg) => { if (Math.abs(a-b) > eps) throw new Error((msg||'') + ': ' + a + ' != ' + b); },
        equal: (a, b, msg) => { if (a !== b) throw new Error((msg||'') + ': ' + a + ' !== ' + b); },
        true: (v, msg) => { if (!v) throw new Error(msg||'expected true'); },
        false: (v, msg) => { if (v) throw new Error(msg||'expected false'); },
        notEqual: (a, b, msg) => { if (a === b) throw new Error(msg||'expected not equal'); },
        throws: (fn, msg) => { try { fn(); throw new Error(msg||'expected throw'); } catch(e) { if (e.message === msg || e.message === 'expected throw') throw e; } }
      };
      testFn(assert);
      console.log('  PASS: ' + testName);
      passed++;
    } catch(e) {
      console.log('  FAIL: ' + testName + ' - ' + e.message);
      failed++;
    }
  }
}

console.log('\n========================');
console.log('总计: ' + (passed + failed) + ' | 通过: ' + passed + ' | 失败: ' + failed);
process.exit(failed > 0 ? 1 : 0);
"
```
Expected: 所有测试通过，退出码 0

- [ ] **Step 4: 提交**

```bash
cd spirograph-studio && git add -A && git commit -m "test: 添加测试运行器与集成测试"
```

---

## Task 12: 启动应用并验证

- [ ] **Step 1: 启动本地服务器**

```bash
cd spirograph-studio && python3 -m http.server 8080
```

- [ ] **Step 2: 在浏览器中打开应用验证**

使用浏览器工具打开 `http://localhost:8080/index.html`，验证：
- 页面正常加载，无 JS 错误
- 形状选择按钮可点击
- 滑块可调节
- 颜色选择器可用
- 播放按钮可触发动画
- 图层管理正常

- [ ] **Step 3: 运行单元测试**

在浏览器中打开 `http://localhost:8080/tests/test-runner.html`，验证所有测试通过。

- [ ] **Step 4: 运行集成测试**

在浏览器中打开 `http://localhost:8080/tests/test-integration.html`，验证所有测试通过。

- [ ] **Step 5: 最终提交**

```bash
cd spirograph-studio && git add -A && git commit -m "chore: 项目完成，所有功能就绪"
```
