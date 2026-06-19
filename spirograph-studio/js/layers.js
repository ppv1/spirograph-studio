// 图层管理 - 管理多个万花尺图层
(function(exports) {
  'use strict';

  let layerIdCounter = 0;

  function generateId() {
    return 'layer_' + (++layerIdCounter) + '_' + Date.now();
  }

  /**
   * 创建默认图层配置
   */
  function createDefaultLayer(name) {
    return {
      id: generateId(),
      name: name || '图层 1',
      visible: true,
      shapeType: 'circle',
      shapeParams: { radius: 250 },
      gearRadius: 60,
      penDistance: 40,
      penColor: '#FF6B6B',
      penWidth: 2,
      opacity: 1,
      pathPoints: [],
      animationProgress: 0
    };
  }

  class LayerManager {
    constructor() {
      this.layers = [];
      this.activeLayerId = null;
      this.maxLayers = 10;

      // 创建默认图层
      const defaultLayer = createDefaultLayer();
      this.layers.push(defaultLayer);
      this.activeLayerId = defaultLayer.id;
    }

    /**
     * 添加图层
     */
    addLayer(config) {
      if (this.layers.length >= this.maxLayers) {
        return null;
      }

      const layerNum = this.layers.length + 1;
      const layer = createDefaultLayer('图层 ' + layerNum);

      // 合并配置
      if (config) {
        Object.assign(layer, config);
      }

      this.layers.push(layer);
      this.activeLayerId = layer.id;
      return layer.id;
    }

    /**
     * 删除图层
     */
    removeLayer(id) {
      // 至少保留一个图层
      if (this.layers.length <= 1) {
        return false;
      }

      const index = this.layers.findIndex(l => l.id === id);
      if (index === -1) return false;

      this.layers.splice(index, 1);

      // 如果删除的是活动图层，切换到最后一个
      if (this.activeLayerId === id) {
        this.activeLayerId = this.layers[this.layers.length - 1].id;
      }

      return true;
    }

    /**
     * 更新图层配置
     */
    updateLayer(id, config) {
      const layer = this.getLayerById(id);
      if (!layer) return false;

      Object.assign(layer, config);
      return true;
    }

    /**
     * 移动图层顺序
     */
    moveLayer(id, direction) {
      const index = this.layers.findIndex(l => l.id === id);
      if (index === -1) return false;

      if (direction === 'up' && index < this.layers.length - 1) {
        [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        return true;
      }
      if (direction === 'down' && index > 0) {
        [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        return true;
      }
      return false;
    }

    /**
     * 切换可见性
     */
    toggleVisible(id) {
      const layer = this.getLayerById(id);
      if (!layer) return false;
      layer.visible = !layer.visible;
      return true;
    }

    /**
     * 获取所有图层
     */
    getLayers() {
      return this.layers;
    }

    /**
     * 根据 ID 获取图层
     */
    getLayerById(id) {
      return this.layers.find(l => l.id === id);
    }

    /**
     * 获取活动图层
     */
    getActiveLayer() {
      return this.getLayerById(this.activeLayerId);
    }

    /**
     * 设置活动图层
     */
    setActiveLayer(id) {
      if (this.getLayerById(id)) {
        this.activeLayerId = id;
        return true;
      }
      return false;
    }

    /**
     * 序列化为 JSON
     */
    toJSON() {
      return {
        version: '1.0',
        canvasSize: { width: 600, height: 600 },
        layers: this.layers.map(l => ({
          name: l.name,
          shapeType: l.shapeType,
          shapeParams: l.shapeParams,
          gearRadius: l.gearRadius,
          penDistance: l.penDistance,
          penColor: l.penColor,
          penWidth: l.penWidth,
          opacity: l.opacity
        }))
      };
    }

    /**
     * 从 JSON 恢复
     */
    fromJSON(json) {
      if (!json || !json.layers) return false;

      this.layers = [];
      for (const layerData of json.layers) {
        const layer = createDefaultLayer(layerData.name);
        Object.assign(layer, layerData);
        layer.id = generateId();
        this.layers.push(layer);
      }

      if (this.layers.length === 0) {
        const defaultLayer = createDefaultLayer();
        this.layers.push(defaultLayer);
      }

      this.activeLayerId = this.layers[0].id;
      return true;
    }
  }

  exports.LayerManager = LayerManager;
})(typeof exports !== 'undefined' ? exports : window);
