/**
 * 交互控制，创建图形
 */

import { getSvgPoint, isClickTooSmall } from '../utils'
import { createShape } from '../shapes'

export class AnnotationCanvas {
    constructor(draw, store, mode) {
        this.draw = draw
        this.store = store
        this.mode = mode

        this.isDrawing = false
        this.start = null
        this.points = []
        this.temp = null

        draw.on('mousedown', this._onMouseDown.bind(this))
        draw.on('mousemove', this._onMouseMove.bind(this))
        draw.on('mouseup', this._onMouseUp.bind(this))
    }

    // 鼠标按下，创建图形
    _onMouseDown(e) {
        if (e.target.closest('g[data-id]')) return
        this.isDrawing = true
        this.start = getSvgPoint(e, this.draw)
        this.temp = createShape(this.draw, this.start, this.mode)
    }

    // 鼠标移动，更新图形
    _onMouseMove(e) {
        if (!this.isDrawing) return
        const p = getSvgPoint(e, this.draw)
        this.temp.update(this.start, p)
    }

    // 鼠标抬起，保存数据 
    _onMouseUp(e) {
        if (!this.isDrawing) return
        const p = getSvgPoint(e, this.draw)
        if (isClickTooSmall(this.start, p)) {
            this.temp.remove()
            this.temp = null
            this.isDrawing = false
            return
        }

        const id = crypto.randomUUID()
        const data = this.temp.getData({ id, type: this.mode })

        this.store.add(data)
        this.temp.remove()
        this.temp = null
        this.isDrawing = false
    }
}