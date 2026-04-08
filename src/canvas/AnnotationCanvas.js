import { getSvgPoint, getDistance } from '../utils/svgPoint'

export class AnnotationCanvas {
  constructor(draw, store, mode) {
    this.draw = draw
    this.store = store
    this.mode = mode

    this.isDrawing = false
    this.start = null
    this.points = []
    this.temp = null

    draw.on('mousedown', this.down.bind(this))
    draw.on('mousemove', this.move.bind(this))
    draw.on('mouseup', this.up.bind(this))
  }

  down(e) {
    if (e.target.closest('g[data-id]')) return

    this.isDrawing = true
    this.start = getSvgPoint(e, this.draw)

    switch(this.mode) {
      case 'rect': 
        this.temp = this.draw.rect(0, 0)
        break;
      case 'circle':
        this.temp = this.draw.ellipse(0, 0)
        break;
      case 'arrow':
        this.temp = this.draw.line(
          this.start.x,
          this.start.y,
          this.start.x,
          this.start.y
        ).stroke({ width: 2, color: 'red' })
        break;
      case 'path':
        this.points = [this.start]
        this.temp = this.draw.path(`M ${this.start.x} ${this.start.y}`)
          .fill('none')
          .stroke({ width: 2, color: 'red' })
    }
    if (['rect', 'circle'].includes(this.mode)) {
      this.temp.move(this.start.x, this.start.y)
      .fill('none')
      .stroke({ width: 2, color: 'red' })
    }
  }

  move(e) {
    if (!this.isDrawing) return

    const p = getSvgPoint(e, this.draw)
    if (this.mode === 'rect') {
      const x = Math.min(this.start.x, p.x)
      const y = Math.min(this.start.y, p.y)
      const w = Math.abs(p.x - this.start.x)
      const h = Math.abs(p.y - this.start.y)

      this.temp.move(x, y).size(w, h)
    }
    if (this.mode === 'circle') {
      const x = Math.min(this.start.x, p.x)
      const y = Math.min(this.start.y, p.y)
      const w = Math.abs(p.x - this.start.x)
      const h = Math.abs(p.y - this.start.y)

      this.temp
        .move(x, y)
        .size(w, h)
    }
    if (this.mode === 'arrow') {
      this.temp.plot(this.start.x, this.start.y, p.x, p.y)
      // 绘制箭头
      if (getDistance(this.start.x, this.start.y, p.x, p.y) > 10) {
          this.temp.marker('end', 6, 6, add => {
            add.path('M 0 0 L 6 3 L 0 6 z').fill('red')
          })
        }
    }
    if (this.mode === 'path') {
      this.points.push(p)
      const d = this.points.map((p, i) =>
        i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`
      ).join(' ')
      this.temp.plot(d)
    }
  }

  up(e) {
    if (!this.isDrawing) return

    const p = getSvgPoint(e, this.draw)
    if (getDistance(this.start.x, this.start.y, p.x, p.y) < 10) {
      this.temp.remove()
      this.temp = null
      this.isDrawing = false
      return
    }

    const id = crypto.randomUUID()
    let data = { id, type: this.mode }

    if (this.mode === 'rect') {
      data = {
        ...data,
        x: this.temp.x(),
        y: this.temp.y(),
        width: this.temp.width(),
        height: this.temp.height()
      }
    }
    if (this.mode === 'circle') {
      data = {
        ...data,
        type: 'circle',
        x: this.temp.x(),
        y: this.temp.y(),
        width: this.temp.width(),
        height: this.temp.height()
      }
    }
    if (this.mode === 'arrow') {
      const { x1, y1, x2, y2 } = this.temp.attr()
      data = {
        ...data,
        x1,
        y1,
        x2,
        y2
      }
    }
    if (this.mode === 'path') {
      data = {
        ...data,
        d: this.temp.attr('d')
      }
    }

    this.store.add(data)
    this.temp.remove()
    this.temp = null
    this.isDrawing = false
  }
}