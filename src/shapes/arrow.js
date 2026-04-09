/**
 * 箭头
 */

import { commonStroke, isClickTooSmall } from '../utils/index'

export function createArrow(draw, start) {
    const arrow = draw.line(start.x, start.y, start.x, start.y)
        .stroke(commonStroke)

    // 扩展更新方法
    arrow.update = (start, point) => {
        arrow.plot(start.x, start.y, point.x, point.y)

        // 距离足够时添加箭头
        if (!isClickTooSmall(start, point)) {
            arrow.marker('end', 6, 6, (add) => {
                add.path('M 0 0 L 6 3 L 0 6 z').fill('red')
            })
        }
    }

    // 扩展获取数据方法
    arrow.getData = (data) => {
        const { x, y, x2, y2 } = arrow.attr()
        return {
            ...data,
            x,
            y,
            x2,
            y2
        }
    }

    return arrow
}
