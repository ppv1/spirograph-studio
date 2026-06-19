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
     * 绘制外框形状轮廓（清晰可见的预览）
     */
    drawShape(shape, options) {
      options = options || {};
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);

      // 外框填充 - 半透明浅色
      this.ctx.fillStyle = options.fillColor || 'rgba(108, 92, 231, 0.04)';
      this.ctx.beginPath();
      this._traceShapePath(this.ctx, shape);
      this.ctx.fill();

      // 外框轮廓 - 清晰的实线
      this.ctx.strokeStyle = options.strokeStyle || 'rgba(108, 92, 231, 0.6)';
      this.ctx.lineWidth = options.lineWidth || 2;
      this.ctx.setLineDash([]);
      this.ctx.beginPath();
      this._traceShapePath(this.ctx, shape);
      this.ctx.stroke();

      this.ctx.restore();
    }

    /**
     * 辅助：追踪形状路径
     */
    _traceShapePath(ctx, shape) {
      if (shape.type === 'circle') {
        ctx.arc(0, 0, shape.radius, 0, 2 * Math.PI);
      } else if (shape.type === 'ellipse') {
        ctx.ellipse(0, 0, shape.a, shape.b, 0, 0, 2 * Math.PI);
      } else {
        // 多边形、星形、花瓣用采样点
        const steps = 360;
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * 2 * Math.PI;
          const p = shape.getPoint(t);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
      }
    }

    /**
     * 绘制路径片段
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
     * 绘制齿轮和笔孔的完整预览（静止状态）
     * 包含：齿轮圆、齿轮齿纹、中心点、笔孔位置、笔孔到中心的连线、笔尖轨迹预览
     */
    drawGearPreview(layer) {
      if (!layer || !layer.pathPoints || layer.pathPoints.length === 0) return;

      const shape = ShapeFactory.create(layer.shapeType, layer.shapeParams);
      const gearRadius = layer.gearRadius;
      const penDistance = layer.penDistance;
      const penColor = layer.penColor;

      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);

      // 1. 绘制图案预览（半透明完整路径，清晰可见）
      this.ctx.strokeStyle = penColor;
      this.ctx.lineWidth = 1.5;
      this.ctx.globalAlpha = 0.3;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.beginPath();
      this.ctx.moveTo(layer.pathPoints[0].x, layer.pathPoints[0].y);
      for (let i = 1; i < layer.pathPoints.length; i++) {
        this.ctx.lineTo(layer.pathPoints[i].x, layer.pathPoints[i].y);
      }
      this.ctx.stroke();
      this.ctx.globalAlpha = 1;

      // 2. 计算齿轮在外框上的初始位置
      // 对于圆形外框，齿轮中心在 (R-r, 0)
      let gearCenterX, gearCenterY;
      if (layer.shapeType === 'circle') {
        const R = layer.shapeParams.radius;
        gearCenterX = R - gearRadius;
        gearCenterY = 0;
      } else {
        // 对于其他形状，使用 t=0 的接触点
        const contactPoint = shape.getPoint(0);
        const normalAngle = contactPoint.tangent - Math.PI / 2;
        gearCenterX = contactPoint.x + gearRadius * Math.cos(normalAngle);
        gearCenterY = contactPoint.y + gearRadius * Math.sin(normalAngle);
      }

      // 3. 绘制齿轮圆（清晰可见）
      // 齿轮填充
      this.ctx.fillStyle = 'rgba(108, 92, 231, 0.08)';
      this.ctx.beginPath();
      this.ctx.arc(gearCenterX, gearCenterY, gearRadius, 0, 2 * Math.PI);
      this.ctx.fill();

      // 齿轮轮廓
      this.ctx.strokeStyle = 'rgba(108, 92, 231, 0.7)';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(gearCenterX, gearCenterY, gearRadius, 0, 2 * Math.PI);
      this.ctx.stroke();

      // 4. 绘制齿轮齿纹（装饰性小刻度）
      const teethCount = Math.max(8, Math.round(gearRadius / 5));
      this.ctx.strokeStyle = 'rgba(108, 92, 231, 0.3)';
      this.ctx.lineWidth = 1;
      for (let i = 0; i < teethCount; i++) {
        const angle = (i / teethCount) * 2 * Math.PI;
        const innerR = gearRadius - 4;
        const outerR = gearRadius + 2;
        this.ctx.beginPath();
        this.ctx.moveTo(
          gearCenterX + innerR * Math.cos(angle),
          gearCenterY + innerR * Math.sin(angle)
        );
        this.ctx.lineTo(
          gearCenterX + outerR * Math.cos(angle),
          gearCenterY + outerR * Math.sin(angle)
        );
        this.ctx.stroke();
      }

      // 5. 绘制齿轮中心点
      this.ctx.fillStyle = 'rgba(108, 92, 231, 0.8)';
      this.ctx.beginPath();
      this.ctx.arc(gearCenterX, gearCenterY, 4, 0, 2 * Math.PI);
      this.ctx.fill();
      this.ctx.strokeStyle = 'rgba(108, 92, 231, 1)';
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();

      // 6. 计算笔孔位置（初始位置在齿轮中心右侧 + penDistance）
      const penX = gearCenterX + penDistance;
      const penY = gearCenterY;

      // 7. 绘制笔孔到齿轮中心的连线
      this.ctx.strokeStyle = penColor;
      this.ctx.lineWidth = 1.5;
      this.ctx.globalAlpha = 0.5;
      this.ctx.setLineDash([3, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(gearCenterX, gearCenterY);
      this.ctx.lineTo(penX, penY);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      this.ctx.globalAlpha = 1;

      // 8. 绘制笔孔（大圆点，颜色醒目）
      // 笔孔外圈光晕
      this.ctx.fillStyle = penColor;
      this.ctx.globalAlpha = 0.2;
      this.ctx.beginPath();
      this.ctx.arc(penX, penY, 10, 0, 2 * Math.PI);
      this.ctx.fill();

      // 笔孔实心
      this.ctx.globalAlpha = 1;
      this.ctx.beginPath();
      this.ctx.arc(penX, penY, 5, 0, 2 * Math.PI);
      this.ctx.fill();

      // 笔孔白色内圈
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.beginPath();
      this.ctx.arc(penX, penY, 2, 0, 2 * Math.PI);
      this.ctx.fill();

      // 9. 绘制标注文字
      this.ctx.font = '11px sans-serif';
      this.ctx.textAlign = 'center';

      // 齿轮半径标注
      this.ctx.fillStyle = 'rgba(108, 92, 231, 0.8)';
      const midR_x = (gearCenterX + penX) / 2;
      const midR_y = gearCenterY + penDistance / 2 + 14;
      this.ctx.fillText('r=' + gearRadius, gearCenterX, gearCenterY + gearRadius + 16);

      // 笔孔距离标注
      this.ctx.fillStyle = penColor;
      this.ctx.fillText('d=' + penDistance, (gearCenterX + penX) / 2, gearCenterY - 10);

      this.ctx.restore();
    }

    /**
     * 绘制动画中的齿轮位置
     */
    drawGearAtProgress(layer, progress) {
      if (!layer || !layer.pathPoints || layer.pathPoints.length === 0) return;
      if (progress <= 0 || progress > 1) return;

      const gearRadius = layer.gearRadius;
      const penDistance = layer.penDistance;
      const penColor = layer.penColor;

      // 获取当前笔尖位置
      const index = Math.min(Math.floor(progress * (layer.pathPoints.length - 1)), layer.pathPoints.length - 1);
      const penPos = layer.pathPoints[index];
      if (!penPos) return;

      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);

      // 估算齿轮中心（笔尖位置的反方向偏移）
      // 简化：齿轮中心在笔尖和画布中心之间
      const dx = penPos.x;
      const dy = penPos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      // 齿轮中心 = 笔尖位置 - penDistance 方向
      const gearCX = penPos.x - penDistance * Math.cos(angle);
      const gearCY = penPos.y - penDistance * Math.sin(angle);

      // 绘制齿轮圆
      this.ctx.fillStyle = 'rgba(108, 92, 231, 0.06)';
      this.ctx.beginPath();
      this.ctx.arc(gearCX, gearCY, gearRadius, 0, 2 * Math.PI);
      this.ctx.fill();

      this.ctx.strokeStyle = 'rgba(108, 92, 231, 0.5)';
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.arc(gearCX, gearCY, gearRadius, 0, 2 * Math.PI);
      this.ctx.stroke();

      // 齿轮中心
      this.ctx.fillStyle = 'rgba(108, 92, 231, 0.6)';
      this.ctx.beginPath();
      this.ctx.arc(gearCX, gearCY, 3, 0, 2 * Math.PI);
      this.ctx.fill();

      // 笔孔连线
      this.ctx.strokeStyle = penColor;
      this.ctx.lineWidth = 1;
      this.ctx.globalAlpha = 0.4;
      this.ctx.setLineDash([2, 2]);
      this.ctx.beginPath();
      this.ctx.moveTo(gearCX, gearCY);
      this.ctx.lineTo(penPos.x, penPos.y);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      this.ctx.globalAlpha = 1;

      // 笔尖点
      this.ctx.fillStyle = penColor;
      this.ctx.beginPath();
      this.ctx.arc(penPos.x, penPos.y, 4, 0, 2 * Math.PI);
      this.ctx.fill();

      // 笔尖白色内圈
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.beginPath();
      this.ctx.arc(penPos.x, penPos.y, 1.5, 0, 2 * Math.PI);
      this.ctx.fill();

      this.ctx.restore();
    }

    /**
     * 渲染所有图层（增强版）
     */
    render(layers, options) {
      options = options || {};
      this.clear();

      const activeLayer = layers.find(l => l.id === options.activeLayerId) ||
                           layers.find(l => l.visible);

      // 1. 先绘制所有非活动图层的已完成路径
      for (const layer of layers) {
        if (!layer.visible) continue;
        if (!layer.pathPoints || layer.pathPoints.length === 0) continue;
        if (layer.id === (options.activeLayerId || activeLayer?.id)) continue;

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

      // 2. 绘制活动图层的外框
      if (activeLayer && options.showShapes !== false) {
        const shape = ShapeFactory.create(activeLayer.shapeType, activeLayer.shapeParams);
        this.drawShape(shape);
      }

      // 3. 绘制活动图层的已完成路径
      if (activeLayer && activeLayer.pathPoints && activeLayer.pathPoints.length > 0) {
        const progress = activeLayer.animationProgress || 0;
        const endIndex = Math.floor(progress * (activeLayer.pathPoints.length - 1));
        if (endIndex > 0) {
          this.drawPath(activeLayer.pathPoints, 0, endIndex, {
            color: activeLayer.penColor,
            width: activeLayer.penWidth,
            opacity: activeLayer.opacity
          });
        }
      }

      // 4. 绘制齿轮和笔孔预览（仅在未播放或已停止时）
      if (activeLayer && options.showShapes !== false) {
        const animState = options.animationState || 'stopped';
        if (animState === 'stopped' || animState === 'completed') {
          this.drawGearPreview(activeLayer);
        } else if (animState === 'playing' || animState === 'paused') {
          this.drawGearAtProgress(activeLayer, activeLayer.animationProgress || 0);
        }
      }
    }

    /**
     * 导出为 Data URL（不含预览辅助线）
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
