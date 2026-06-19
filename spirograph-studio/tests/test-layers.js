// 图层管理测试
(function(exports) {
  const tests = {};

  tests['LayerManager: 初始状态有一个默认图层'] = function(assert) {
    const mgr = new LayerManager();
    const layers = mgr.getLayers();
    assert.equal(layers.length, 1, 'should have 1 default layer');
    assert.true(mgr.getActiveLayer() !== null, 'active layer should exist');
  };

  tests['LayerManager: 添加图层'] = function(assert) {
    const mgr = new LayerManager();
    const id = mgr.addLayer({ penColor: '#FF0000' });
    assert.equal(mgr.getLayers().length, 2, 'should have 2 layers');
    assert.equal(mgr.getActiveLayer().id, id, 'new layer should be active');
  };

  tests['LayerManager: 删除图层'] = function(assert) {
    const mgr = new LayerManager();
    const id1 = mgr.addLayer({});
    mgr.removeLayer(id1);
    assert.equal(mgr.getLayers().length, 1, 'should have 1 layer after delete');
  };

  tests['LayerManager: 不能删除最后一个图层'] = function(assert) {
    const mgr = new LayerManager();
    const layers = mgr.getLayers();
    mgr.removeLayer(layers[0].id);
    assert.equal(mgr.getLayers().length, 1, 'should still have 1 layer');
  };

  tests['LayerManager: 更新图层配置'] = function(assert) {
    const mgr = new LayerManager();
    const layer = mgr.getActiveLayer();
    mgr.updateLayer(layer.id, { penColor: '#00FF00' });
    assert.equal(mgr.getActiveLayer().penColor, '#00FF00', 'color should be updated');
  };

  tests['LayerManager: 切换可见性'] = function(assert) {
    const mgr = new LayerManager();
    const layer = mgr.getActiveLayer();
    const initial = layer.visible;
    mgr.toggleVisible(layer.id);
    assert.equal(mgr.getActiveLayer().visible, !initial, 'visibility should toggle');
  };

  tests['LayerManager: 设置活动图层'] = function(assert) {
    const mgr = new LayerManager();
    const id1 = mgr.addLayer({});
    const id2 = mgr.addLayer({});
    mgr.setActiveLayer(id1);
    assert.equal(mgr.getActiveLayer().id, id1, 'active should be id1');
  };

  tests['LayerManager: 上移图层'] = function(assert) {
    const mgr = new LayerManager();
    const id1 = mgr.addLayer({});
    mgr.moveLayer(id1, 'up');
    const layers = mgr.getLayers();
    assert.equal(layers[layers.length - 1].id, id1, 'layer should be moved up');
  };

  tests['LayerManager: 图层数量限制'] = function(assert) {
    const mgr = new LayerManager();
    for (let i = 0; i < 15; i++) {
      mgr.addLayer({});
    }
    assert.true(mgr.getLayers().length <= 10, 'should be <= 10 layers, got ' + mgr.getLayers().length);
  };

  tests['LayerManager: 序列化为JSON'] = function(assert) {
    const mgr = new LayerManager();
    const json = mgr.toJSON();
    assert.true(json.layers !== undefined, 'should have layers array');
    assert.true(json.layers.length > 0, 'should have at least 1 layer');
  };

  tests['LayerManager: 从JSON恢复'] = function(assert) {
    const mgr = new LayerManager();
    mgr.addLayer({ penColor: '#0000FF' });
    const json = mgr.toJSON();

    const mgr2 = new LayerManager();
    mgr2.fromJSON(json);
    assert.equal(mgr2.getLayers().length, json.layers.length, 'layer count should match');
  };

  exports.testLayers = tests;
})(typeof exports !== 'undefined' ? exports : window);
