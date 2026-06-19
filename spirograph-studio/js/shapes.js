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
