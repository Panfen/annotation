/**
 * 渲染当前数据，图形控制
 */

import '@svgdotjs/svg.draggable.js'
import { ShapeManager } from '../handlers/ShapeManager'
import { TextManager } from '../handlers/TextManager'
import { DragHandler } from '../handlers/DragHandler'
import { ControlHandler } from '../handlers/ControlHandler'

export class AnnotationRenderer {
    constructor(draw, store) {
        this.draw = draw
        this.store = store
        this.map = new Map()
        this.selected = null

        // 初始化子模块
        this.shapeManager = new ShapeManager(draw)
        this.textManager = new TextManager()
        this.dragHandler = new DragHandler(store, this.shapeManager)
        this.controlHandler = new ControlHandler(store, this)

        // 订阅store自动渲染
        store.subscribe(() => this.render())

        this.draw.on('click', () => {
            this.clearSelectBy(this.selected)
        })
    }

    /**
     * 选中标注
     */
    select(id) {
        if (!id) return
        // 先清空上一个选中
        if (this.selected) {
            this.clearSelectBy(this.selected)
        }
        this.selected = id
        const item = this.store.items.get(id)
        this._update(item)
    }

    clearSelectBy(id) {
        if (!id) return
        const node = this.map.get(id)
        node.controls?.group.remove()
        node.controls = null
        this.selected = null
    }

    render() {
        // 新增 & 更新
        this.store.items.forEach(item => {
            if (!this.map.has(item.id)) {
                this._create(item)
            } else {
                this._update(item)
            }
        })

        // 删除
        this.map.forEach((node, id) => {
            if (!this.store.items.has(id)) {
                node.group?.remove()
                this.map.delete(id)
            }
        })
    }

    /**
     * 创建标注图形
     */
    _create(item) {
        const group = this.draw.group().data('id', item.id)

        const shape = this.shapeManager.createShape(group, item)
        const text = this.textManager.createText(group, item)

        // 拖拽
        this.dragHandler.bindGrag(group, item)

        group.on('click', e => {
            e.stopPropagation()
            this.select(item.id) 
        })

        this.map.set(item.id, {
            group,
            shape,
            text,
        })
    }

    /**
     * 更新标注图形
     */
    _update(item) {
        const node = this.map.get(item.id)
        if (!node) return

        this.shapeManager.updateShape(node.shape, item)
        this.textManager.updateText(node.text, item, this.map)
        this.controlHandler.updateControls(node, item, this.selected)
    }
}