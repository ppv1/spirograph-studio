// 预设模板 - 提供几个漂亮的预设图案
(function(exports) {
  'use strict';

  const PRESETS = [
    {
      name: '经典花朵',
      layers: [{
        shapeType: 'circle',
        shapeParams: { radius: 250 },
        gearRadius: 50,
        penDistance: 30,
        penColor: '#FF6B6B',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '五角星花',
      layers: [{
        shapeType: 'star',
        shapeParams: { points: 5, outerRadius: 250, innerRadius: 100 },
        gearRadius: 60,
        penDistance: 40,
        penColor: '#6C5CE7',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '彩虹叠加',
      layers: [
        {
          shapeType: 'circle',
          shapeParams: { radius: 250 },
          gearRadius: 75,
          penDistance: 50,
          penColor: '#FF6B6B',
          penWidth: 2,
          opacity: 0.8
        },
        {
          shapeType: 'circle',
          shapeParams: { radius: 250 },
          gearRadius: 50,
          penDistance: 35,
          penColor: '#4ECDC4',
          penWidth: 2,
          opacity: 0.8
        },
        {
          shapeType: 'circle',
          shapeParams: { radius: 250 },
          gearRadius: 30,
          penDistance: 20,
          penColor: '#FFE66D',
          penWidth: 2,
          opacity: 0.8
        }
      ]
    },
    {
      name: '椭圆花纹',
      layers: [{
        shapeType: 'ellipse',
        shapeParams: { a: 280, b: 180 },
        gearRadius: 50,
        penDistance: 35,
        penColor: '#00CEC9',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '花瓣旋涡',
      layers: [{
        shapeType: 'flower',
        shapeParams: { petals: 6, radius: 250, depth: 0.6 },
        gearRadius: 45,
        penDistance: 30,
        penColor: '#FD79A8',
        penWidth: 2,
        opacity: 1
      }]
    },
    {
      name: '六边形万花',
      layers: [{
        shapeType: 'polygon',
        shapeParams: { sides: 6, radius: 250, cornerRadius: 0 },
        gearRadius: 55,
        penDistance: 38,
        penColor: '#FDCB6E',
        penWidth: 2,
        opacity: 1
      }]
    }
  ];

  exports.PRESETS = PRESETS;
})(typeof exports !== 'undefined' ? exports : window);
