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
