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
