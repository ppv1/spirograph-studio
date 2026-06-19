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
