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
