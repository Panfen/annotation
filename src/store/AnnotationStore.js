export class AnnotationStore {
  constructor() {
    this.items = new Map()

    this.history = []
    this.redoStack = []

    this.subscribers = []
  }

  /**
   * 订阅更新
   */
  subscribe(fn) {
    this.subscribers.push(fn)
  }

  _notify(action) {
    this.subscribers.forEach(fn => fn(action))
  }

  /**
   * 添加标注
   */
  add(annotation) {
    this.items.set(annotation.id, annotation)

    const action = {
      type: 'add',
      id: annotation.id,
      data: annotation
    }

    this._push(action)
  }

  /**
   * 删除标注（新增）
   */
  remove(id) {
    if (!this.items.has(id)) return

    const before = this.items.get(id)

    this.items.delete(id)

    const action = {
      type: 'remove',
      id,
      before
    }

    this._push(action)
  }

  /**
   * 批量清空（新增）
   */
  clear() {
    const before = new Map(this.items)

    this.items.clear()

    const action = {
      type: 'clear',
      before
    }

    this._push(action)
  }

  /**
   * 更新（拖拽 / resize / 编辑）
   */
  applyUpdate(id, before, after) {
    if (!this.items.has(id)) return

    this.items.set(id, after)

    const action = {
      type: 'update',
      id,
      before,
      after
    }

    this._push(action)
  }

  /**
   * undo
   */
  undo() {
    const action = this.history.pop()
    if (!action) return

    this.redoStack.push(action)

    switch (action.type) {
      case 'add':
        this.items.delete(action.id)
        break

      case 'remove':
        this.items.set(action.id, action.before)
        break

      case 'update':
        this.items.set(action.id, action.before)
        break

      case 'clear':
        this.items = new Map(action.before)
        break
    }

    this._notify({ type: 'undo', action })
  }

  /**
   * redo
   */
  redo() {
    const action = this.redoStack.pop()
    if (!action) return

    this.history.push(action)

    switch (action.type) {
      case 'add':
        this.items.set(action.id, action.data)
        break

      case 'remove':
        this.items.delete(action.id)
        break

      case 'update':
        this.items.set(action.id, action.after)
        break

      case 'clear':
        this.items.clear()
        break
    }

    this._notify({ type: 'redo', action })
  }

  /**
   * 推入历史栈
   */
  _push(action) {
    this.history.push(action)
    this.redoStack.length = 0
    this._notify(action)
  }

  export() {
    return Array.from(this.items.values())
  }
}