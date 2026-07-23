import FieldManager from './FieldManager'

export default class ArrayFieldManager<V extends unknown[] = unknown[]> extends FieldManager<V> {
  /**
   * 收集各索引下包含的字段
   */
  private get itemFields() {
    return Array.from(this.form.fieldMap.values())
      .filter((field) => field.path.startsWith(`${this.path}[`) && field.path !== this.path)
      .reduce(
        (prev, cur) => {
          const index = cur.path.replace(this.path, '').match(/\[(\d+)\]/)?.[1]
          if (typeof index === 'undefined') return prev
          if (prev[+index]) {
            prev[+index].push(cur)
          } else {
            prev[+index] = [cur]
          }
          return prev
        },
        [] as Array<Array<FieldManager<V> | ArrayFieldManager<V>>>
      )
  }

  private changeIndex(field: FieldManager<V>, targetIndex: number) {
    const { path } = field
    if (!path.startsWith(this.path)) return
    this.form.fieldMap.delete(path)
    const [, , rest = ''] = path.replace(this.path, '').match(/\[(\d+)\](.+)/) || []
    field.prePath = `${this.path}[${targetIndex}]`
    field.path = `${field.prePath}${rest}`
    this.form.fieldMap.set(field.path, field)
  }

  /**
   * 交换两个指定索引项的位置，用于拖拽排序
   */
  public async moveItem(index: number, targetIndex: number) {
    // 更新 field
    const fromFields = this.itemFields[index]
    const targetFields = this.itemFields[targetIndex]
    fromFields.forEach((field) => this.changeIndex(field, targetIndex))
    targetFields.forEach((field) => this.changeIndex(field, index))

    // 更新 data
    const nextValue = [...this.value]
    nextValue[index] = this.value[targetIndex]
    nextValue[targetIndex] = this.value[index]
    this.setValue(nextValue as V)
  }

  public async removeItem(index: number) {
    // 更新 field
    const len = this.itemFields.length
    const itemFields = [...this.itemFields]
    itemFields[index].forEach((field) => this.form.fieldMap.delete(field.path))
    for (let i = index + 1; i < len; i++) {
      itemFields[i].forEach((field) => this.changeIndex(field, i - 1))
    }

    // 更新 data
    const nextValue = [...this.value]
    nextValue.splice(index, 1)
    this.setValue(nextValue as V)
  }
}
