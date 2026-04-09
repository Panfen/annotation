/**
 * 矩形
 */

import { commonStroke } from "../utils/index"

export function createRect(draw, start) {
    const rect = draw.rect(0, 0)
        .move(start.x, start.y) 
        .fill('transparent')
        .stroke(commonStroke)

    // 扩展更新方法
    rect.update = (start, point) => {
        const x = Math.min(start.x, point.x)
        const y = Math.min(start.y, point.y)
        const w = Math.abs(point.x - start.x)
        const h = Math.abs(point.y - start.y)
        rect.move(x, y).size(w, h)
    }

    // 扩展获取数据方法
    rect.getData = (data) => ({
        ...data,
        x: rect.x(),
        y: rect.y(),
        width: rect.width(),
        height: rect.height(),
    })

    return rect 
}