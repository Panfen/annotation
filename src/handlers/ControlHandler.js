/**
 * 控制点处理（处理选中后的控制点、缩放、拖拽调整）
 */

export class ControlHandler { 
    constructor(store, renderer) {
        this.store = store
        this.renderer = renderer
    }

    /**
     * 创建控制点
     */
    _createControls(node, item) {
        const group = node.group.group()
        const handles = []
        const points = this._getControlPoints(item)

        points.forEach(p => {
            handles.push({
                el: this._createHandle(group, p, item),
                dir: p.dir,
            })
        })

        node.controls = {
            group,
            handles,
        }
    }

    /**
     * 更新控制点位置
     */
    updateControls(node, item, selectedId) {
        if (!node) return
        // 非选中，隐藏
        if (selectedId !== item.id) {
            node.controls?.group.remove()
            node.controls = null
            return
        }

        // 无控制点，创建
        if (!node.controls) {
            this._createControls(node, item)
            return
        }

        const points = this._getControlPoints(item)
        // 更新位置
        node.controls.handles.forEach((h, i) => {
            const p = points[i]
            h.el.center(p.x, p.y)
        })
    }

    /**
     * 获取控制点坐标
     */
    _getControlPoints(item) {
        if (item.type === 'rect' || item.type === 'circle') {
            const { x, y, width, height } = item

            return [
                { x, y, dir: 'nw' },
                { x: x + width / 2, y, dir: 'n' },
                { x: x + width, y, dir: 'ne' },

                { x, y: y + height / 2, dir: 'w' },
                { x: x + width, y: y + height / 2, dir: 'e' },

                { x, y: y + height, dir: 'sw' },
                { x: x + width / 2, y: y + height, dir: 's' },
                { x: x + width, y: y + height, dir: 'se' }
            ]
        }

        if (item.type === 'arrow') {
            return [
                { x: item.x1, y: item.y1, dir: 'start' },
                { x: item.x2, y: item.y2, dir: 'end' }
            ]
        }

        return []
    }

    /**
     * 创建单个控制点
     */
    _createHandle(group, point, item) {
        const handle = group.circle(8)
            .center(point.x, point.y)
            .fill('#fff')
            .stroke({ width: 2, color: '#1890ff' })
            .css('cursor', this._getCursor(point.dir))

        handle.draggable()

        let start = null
        let totalDx = 0
        let totalDy = 0

        handle.on('mousedown', (e) => e.stopPropagation())

        handle.on('dragstart', (e) => {
            start = { ...this.store.items.get(item.id) }
            totalDx = 0
            totalDy = 0
        })
        handle.on('dragmove', (e) => {
            totalDx += e.detail.dx
            totalDy += e.detail.dy
            const next = this._resize(item.type, start, point.dir, totalDx, totalDy)
            this.store.items.set(item.id, next)

            // 局部更新
            this.renderer._update(next)
        })
            handle.on('dragend', () => {
            const end = this.store.items.get(item.id)
            this.store.applyUpdate(item.id, start, end)
        })

        return handle
    }

    /**
     * 缩放/调整大小逻辑
     */
    _resize(type, start, dir, dx, dy) {
        if (['rect', 'circle'].includes(type)) {
            return this._resizeRectLick(start, dir, dx, dy)
        }
        if (type === 'arrow') {
            return this._resizeArrow(start, dir, dx, dy)
        }
        return start
    }

    /**
     * 缩放/调整矩形
     */
    _resizeRectLick(start, dir, dx, dy) {
        let { x, y, width, height } = start
        const min = 10

        if (dir.includes('e')) width += dx
        if (dir.includes('s')) height += dy

        if (dir.includes('w')) {
            x += dx
            width -= dx // todo 防止反向翻转
        }

        if (dir.includes('n')) {
            y += dy
            height -= dy // todo 防止反向翻转
        }

        // 最小限制
        width = Math.max(width, min)
        height = Math.max(height, min)

        return { ...start, x, y, width, height }
    }

    /**
     * 缩放/调整箭头
     */
    _resizeArrow(start, dir, dx, dy) {
        const next = { ...start}
        if (dir === 'start') {
            next.x1 += dx
            next.y1 += dy
        }
        if (dir === 'end') {
            next.x2 += dx
            next.y2 += dy
        }
        return next
    }


    /**
     * 获取控制点的Cursor样式
     */
    _getCursor(dir) {
        const map = {
            n: 'ns-resize',
            s: 'ns-resize',
            e: 'ew-resize',
            w: 'ew-resize',
            ne: 'nesw-resize',
            sw: 'nesw-resize',
            nw: 'nwse-resize',
            se: 'nwse-resize'
        }
        return map[dir] || 'pointer'
    }
}