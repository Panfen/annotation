// 获取点在svg中的坐标
export function getSvgPoint(evt, draw) {
  const pt = draw.node.createSVGPoint()
  pt.x = evt.clientX
  pt.y = evt.clientY
  return pt.matrixTransform(draw.node.getScreenCTM().inverse())
}

// 计算两点的距离
export function getDistance(x1, y1, x2, y2) {
  return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2))
}
