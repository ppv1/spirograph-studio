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
