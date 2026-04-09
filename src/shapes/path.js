/**
 * 自由路径
 */

import { commonStroke } from "../utils/index"

export function createPath(draw, start) {
    const path = draw.path(`M ${start.x} ${start.y}}`)
        .fill('transparent')
        .stroke(commonStroke)

    const points = [start]

    // 扩展更新方法
    path.update = (start, point) => {
        points.push(point)
        const d = points.map((p, i) => i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`).join(' ')
        path.plot(d)
    }

    // 扩展获取数据方法
    path.getData = (data) => ({
        ...data,
        d: path.attr('d')
    })

    return path
}