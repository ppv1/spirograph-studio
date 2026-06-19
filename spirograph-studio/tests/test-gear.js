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
