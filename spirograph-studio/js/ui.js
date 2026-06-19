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
