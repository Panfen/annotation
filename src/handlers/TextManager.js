/**
 * 标注文字管理（处理标注文本的创建、位置计算、更新）
 */

export class TextManager {

    /**
     * 创建标注文本
     */
    createText(group, item) {
        item.text = item.text || '标注'

        const { x, y } = this.getTextPosition(item)
        return group
            .text(item.text)
            .move(x, y)
            .font({ size: 14, family: 'Arial' })
            .fill('red')
    }

    /**
     * 更新标注文本
     */
    updateText(textEl, item) {
        if (!item.text) {
            textEl?.remove()
            return
        }

        const { x, y } = this.getTextPosition(item)
        if (!textEl) {
            const node = map.get(item.id)
            node.text = this.createText(node.group, item)
            return
        }
        textEl.text(item.text).move(x, y)
    }

    /**
     * 获取标注文本位置
     */
    getTextPosition(item) {
        let x = 0, y = 0
        switch (item.type) {
            case 'rect':
            case 'circle':
                x = item.x
                y = item.y - 20
                break
            case 'arrow':
                x = item.x1,
                y = Math.min(item.y1, item.y2) - 20
                break
            case 'path':
                const match = item.d.match(/M\s*([\d.]+)\s*([\d.]+)/)
                if (match) {
                    x = parseFloat(match[1])
                    y = parseFloat(match[2]) - 20
                }
                break
        }
        return { x, y }
    }
}