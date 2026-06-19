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
        activeLayerId: activeLayer ? activeLayer.id : null,
        animationState: this.animationEngine.getState()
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
