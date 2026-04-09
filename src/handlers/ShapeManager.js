/**
 * 渲染态图形创建与更新（处理各类标注图形的创建、样式、更新）
 */

import '@svgdotjs/svg.draggable.js'
import { commonStroke } from '../utils'

export class ShapeManager {
    constructor(draw) {
        this.draw = draw
    }

    /**
     * 创建图形
     */
    createShape(group, item) {
        let shape

        switch (item.type) {
            case 'rect':
                shape = group.rect(item.width, item.height).move(item.x, item.y)
                break
            case 'circle':
                shape = group.ellipse(item.width, item.height).move(item.x, item.y)
                break
            case 'arrow':
                shape = group.line(item.x1, item.y1, item.x2, item.y2)
                break
            case 'path':
                shape = group.path(item.d)
                break;
            default:
                shape = group.rect(0, 0)
        }

        // 统一样式
        shape.fill('transparent').stroke({ width: 2, color: 'red' }).css('cursor', 'move')

        // 绘制箭头
        if (item.type === 'arrow') {
            shape.marker('end', 6, 6, add => {
                add.path('M 0 0 L 6 3 L 0 6 z').fill('red')
            })
        }

        return shape
    }

    /**
     * 更新图形
     */
    updateShape(shape, item) {
        switch (item.type) {
            case 'rect':
            case 'circle':
                shape.move(item.x, item.y).size(item.width, item.height)
                break
            case 'arrow':
                shape.plot(item.x1, item.y1, item.x2, item.y2)
                break
            case 'path':
                shape.plot(item.d)
                break
        }
    }

    /**
     * 平移 Path 路径
     */
    translatePath(d, dx, dy) {
        return d.replace(/([ML])\s*([\d.]+)\s*([\d.]+)/g, (_, cmd, x, y) => {
            return `${cmd} ${parseFloat(x) + dx} ${parseFloat(y) + dy}`
        })
    }
}