/**
 * 圆形
 */

import { commonStroke } from "../utils/index"

export function createCircle(draw, start) {
    const circle = draw.ellipse(0, 0)
        .move(start.x, start.y)
        .fill('transparent')
        .stroke(commonStroke)

    // 扩展更新方法
    circle.update = (start, point) => {
        const x = Math.min(start.x, point.x)
        const y = Math.min(start.y, point.y)
        const w = Math.abs(point.x - start.x)
        const h = Math.abs(point.y - start.y)
        circle.move(x, y).size(w, h)
    }

    // 扩展获取数据方法
    circle.getData = (data) => ({
        ...data,
        x: circle.x(),
        y: circle.y(),
        width: circle.width(),
        height: circle.height(),
    })

    return circle
}

