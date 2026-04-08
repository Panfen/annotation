import '@svgdotjs/svg.draggable.js'

export class AnnotationRenderer {
  constructor(draw, store) {
    this.draw = draw
    this.store = store
    this.map = new Map()
    this.selected = null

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
      this._updateControls(item)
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
   * 创建标注
   */
  _create(item) {
    const g = this.draw.group().data('id', item.id)

    let shape = this._createShape(g, item)
    let textEl = this._createText(g, item)

    // 拖拽
    this._bindDrag(g, item)

    g.on('click', e => {
      e.stopPropagation()
      this.select(item.id) 
    })

    this.map.set(item.id, {
      group: g,
      shape,
      text: textEl
    })
  }

  /**
   * 更新标注
   */
  _update(item) {
    const node = this.map.get(item.id)
    if (!node) return

    this._updateShape(node.shape, item)
    this._updateText(node.text || '标注', item)
    this._updateControls(item)
  }

  /**
   * 创建图形
   */
  _createShape(g, item) {
    let shape

    switch (item.type) {
      case 'rect':
        shape = g.rect(item.width, item.height)
          .move(item.x, item.y)
          .css('cursor', 'move')
        break

      case 'circle':
        shape = g.ellipse(item.width, item.height)
          .move(item.x, item.y)
          .css('cursor', 'move')
        break

      case 'arrow':
        shape = g.line(item.x1, item.y1, item.x2, item.y2)
          .css('cursor', 'move')
        break

      case 'path':
        shape = g.path(item.d)
          .css('cursor', 'move')
        break

      default:
        shape = g.rect(0, 0)
    }

    shape.fill('transparent').stroke({ width: 2, color: 'red' })

    // 箭头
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
  _updateShape(shape, item) {
    switch (item.type) {
      case 'rect':
        shape.move(item.x, item.y)
          .size(item.width, item.height)
        break

      case 'circle':
        shape.move(item.x, item.y)
          .size(item.width, item.height)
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
   * 创建文字
   */
  _createText(g, item) {
    item.text = '标注'
    if (!item.text) return null

    const { x, y } = this._getTextPosition(item)

    return g.text(item.text)
      .move(x, y)
      .font({ size: 14, family: 'Arial' })
      .fill('red')
  }

  /**
   * 更新文字
   */
  _updateText(textEl, item) {
    if (!item.text) {
      if (textEl) textEl.remove()
      return
    }

    const { x, y } = this._getTextPosition(item)

    if (!textEl) {
      // 不存在则新建
      const g = this.map.get(item.id).group
      this.map.get(item.id).text = this._createText(g, item)
    } else {
      textEl.text(item.text)
      textEl.move(x, y)
    }
  }

  /**
   * 文本位置（统一左上角逻辑）
   */
  _getTextPosition(item) {
    let x = 0
    let y = 0

    switch (item.type) {
      case 'rect':
        x = item.x
        y = item.y - 20
        break

      case 'circle':
        x = item.x
        y = item.y - 20
        break

      case 'arrow':
        x = Math.min(item.x1, item.x2)
        y = Math.min(item.y1, item.y2) - 20
        break

      case 'path':
        // 取 path 起点
        const match = item.d.match(/M\s*([\d.]+)\s*([\d.]+)/)
        if (match) {
          x = parseFloat(match[1])
          y = parseFloat(match[2]) - 20
        }
        break
    }

    return { x, y }
  }

  /**
   * 拖拽逻辑（统一）
   */
  _bindDrag(g, item) {
    g.draggable()

    let startBox = null
    let before = null

    g.on('dragstart', (e) => {
      startBox = e.detail.box
      before = { ...this.store.items.get(item.id) }
    })

    g.on('dragend', (e) => {
      const endBox = e.detail.box

      const dx = endBox.x - startBox.x
      const dy = endBox.y - startBox.y

      // 移动较小不处理
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return

      let after = { ...before }

      switch (item.type) {
        case 'rect':
          after.x += dx
          after.y += dy
          break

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
          after.d = this._translatePath(before.d, dx, dy)
          break
      }

      this.store.applyUpdate(item.id, before, after)
    })
  }

  /**
   * 平移 path（关键点）
   */
  _translatePath(d, dx, dy) {
    return d.replace(/([ML])\s*([\d.]+)\s*([\d.]+)/g, (match, cmd, x, y) => {
      return `${cmd} ${parseFloat(x) + dx} ${parseFloat(y) + dy}`
    })
  }

  // 创建控制点
  _createControls(node, item) {
    const group = node.group.group()
    const handles = []
    const points = this._getControlPoints(item)
    points.forEach(p => {
      const handle = this._createHandle(group, p, item)
      handles.push({ el: handle, dir: p.dir })
    })
    node.controls = {
      group,
      handles
    }
  }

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

  // 更新控制点
  _updateControls(item) {
    const node = this.map.get(item.id)
    if (!node) return

    // 非选中，不展示
    if (this.selected !== item.id) {
      node.controls?.group.remove()
      node.controls = null
      return
    }
  
    // 清空旧控制点
    if (!node.controls) {
      this._createControls(node, item)
      return
    }

    const points = this._getControlPoints(item)

    node.controls.handles.forEach((h, i) => {
      const p = points[i]
      h.el.center(p.x, p.y)
    })
  }

  _createHandle(g, point, item) {
    const handle = g.circle(8)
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
      this._update(next)
      this._updateControls(next)
    })
    handle.on('dragend', () => {
      const end = this.store.items.get(item.id)
      this.store.applyUpdate(item.id, start, end)
    })

    return handle
  }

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

  _resize(type, start, dir, dx, dy) {
    if (['rect', 'circle'].includes(type)) {
      return this._resizeRectLick(start, dir, dx, dy)
    }
    if (type === 'arrow') {
      return this._resizeArrow(start, dir, dx, dy)
    }
  }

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
}