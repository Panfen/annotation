/**
 * 框选图形创建工厂
 */

import { createRect } from './rect'
import { createCircle } from './circle'
import { createArrow } from './arrow'
import { createPath } from './path'

// 创建图形
const createShape = (draw, start, type) => {
    const shapeMap = {
        rect: () => createRect(draw, start),
        circle: () => createCircle(draw, start),
        arrow: () => createArrow(draw, start),
        path: () => createPath(draw, start),
    }
    return shapeMap[type]()
}

export { createShape }