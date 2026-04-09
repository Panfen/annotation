/**
 * 拖拽处理
 */

export class DragHandler {
    constructor(store, shapeManager) {
        this.store = store
        this.shapeManager = shapeManager
    }

    /**
     * 绑定拖拽
     */
    bindGrag(group, item) {
        group.draggable()
        let startBox = null
        let before = null

        group.on('dragstart', (e) => {
            startBox = e.detail.box
            before = { ...this.store.items.get(item.id) }
        })

        group.on('dragend', (e) => { 
            const endBox = e.detail.box
            const dx = endBox.x - startBox.x
            const dy = endBox.y - startBox.y

            // 微小移动不处理
            if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return

            const after = this.calcDragResult(before, dx, dy)
            this.store.applyUpdate(item.id, before, after)
        })
    }

    /**
   * 计算拖拽后的新数据
   */
    calcDragResult(before, dx, dy) {
        const after = { ...before }
        switch (before.type) {
            case 'rect':
            case 'circle':
                after.x += dx
                after.y += dy
                break
            case 'arrow':
                after.x1 += dx
                after.y1 += dy
                after.x2 += dx
                after.y2 += dy
                break
            case 'path':
                after.d = this.shapeManager.translatePath(before.d, dx, dy)
                break
        }
        return after
    }
}