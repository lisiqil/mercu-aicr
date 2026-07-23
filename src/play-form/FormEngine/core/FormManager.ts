/* eslint-disable no-new-func */
import { createContext } from 'react'
import { set, get, cloneDeep } from 'lodash'
import FieldManager from './FieldManager'
import ArrayFieldManager from './ArrayFieldManager'
import fillArrayItemId from '../utils/fillArrayItemId'
import logger from '../utils/logger'
import VoidFieldManager from './VoidFieldManager'
// @ts-ignore
import { walkObject } from 'walk-object'
import { ARRAY_ITEM_ID, INNER_PATH_KEY } from '../const'

export const InstanceContext = createContext<FormManager>({} as FormManager)

export default class FormManager {
  private data: any

  public fieldMap: Map<string, FieldManager<any> | ArrayFieldManager<any>> = new Map()
  public voidFieldMap: Map<string, VoidFieldManager> = new Map()
  public depsMap: Map<string, string[]> = new Map()

  private onValidate: () => void
  private dataDecode: (data: any) => any
  private dataEncode: (options?: { removeTempProp?: boolean }) => any

  constructor(
    data: any,
    hooks: { onValidate: (errorFelids: FieldManager[], data: any) => void },
    schema: MercuryForm.UISchema.Schema,
    cb?: (form: FormManager) => void
  ) {
    this.dataDecode = (data) => {
      this.data = cloneDeep(data)
      schema.dataTransform?.forEach((options) => {
        if (options.preset === 'objectToArray') {
          const { target, keyProp } = options
          const originalValue = get(this.data, target, [])
          const newValue = Object.entries(originalValue).reduce((acc, [k, v]: [string, any]) => {
            const item = { ...v }
            if (!item[keyProp]) item[keyProp] = Number(k)
            return [...acc, item]
          }, [] as any[])
          set(this.data, target, newValue)
        }
      })
      if (schema.decode) this.data = schema.decode(this.data)
    }
    this.dataEncode = (options) => {
      const _data = cloneDeep(this.data)
      schema.dataTransform?.forEach((_options) => {
        if (_options.preset === 'objectToArray') {
          const { target, keyProp } = _options
          const originalValue = get(_data, target)
          if (!Array.isArray(originalValue)) return

          const newValue = originalValue.reduce(
            (acc, cur) => ({
              ...acc,
              [cur[keyProp]]: cur
            }),
            {}
          )
          set(_data, target, newValue)
        } else if (_options.preset === 'tempProp') {
          if (options?.removeTempProp) {
            try {
              walkObject(_data, ({ location }: any) => {
                if (_options.keyPropList.includes(location.at(-1))) {
                  set(_data, location.join('.'), undefined)
                }
              })
            } catch (e) {
              logger.error(e)
            }
          }
        }
      })
      if (schema.encode) return schema.encode(_data)
      return _data
    }

    let _data = data
    const isArrayPlayForm = schema.type === 'array'
    const isArrayWithoutTabsPlayForm = schema.type === 'array-without-tabs'
    if (isArrayPlayForm && Array.isArray(data)) {
      _data = fillArrayItemId(data)
    } else if (isArrayWithoutTabsPlayForm && Array.isArray(data)) {
      // 如碎片玩法，需要加一个 wrapper 对象
      _data = { [INNER_PATH_KEY.ROOT]: data, [ARRAY_ITEM_ID]: 0 }
    } else {
      _data = { ...data, [ARRAY_ITEM_ID]: 0 }
    }

    this.dataDecode(_data)
    this.onValidate = () => hooks.onValidate(this.errorFelids, this.data)
    if (cb) cb(this)
  }

  public registryField(options: MercuryForm.UISchema.Controller): FieldManager | ArrayFieldManager {
    const { rules, path, effects, related, computed_wip, dependencies } = options
    let field = this.fieldMap.get(path)
    if (!field) {
      // logger.log('bind field', path)

      let value = get(this.data, path)
      // 未定义则填充为默认值
      if (value === undefined) {
        value = options.defaultValue
        set(this.data, path, value)
      }
      // 给数组类型补齐 itemID
      if (Array.isArray(value)) {
        value = fillArrayItemId(value, 'arrayItemIdBind' in options ? options.arrayItemIdBind : undefined)
        set(this.data, path, value)
      }
      // 计算默认值
      if (options.related?.defaultValue?.[0]) {
        const { target, expression } = options.related.defaultValue[0]
        let targetPath = target
        if (target.startsWith('$.current') && options.prePath) {
          targetPath = path.split('.').slice(0, -1).concat(target.replace('$.current.', '')).join('.')
        }

        try {
          value = new Function('$', `return ${expression}`)({ controller: { value: get(this.data, targetPath) } })
          set(this.data, path, value)
        } catch {
          // nothing
        }
      }
      // 计算默认值 computed
      if (options.computed_wip?.defaultValue) {
        try {
          value = options.computed_wip.defaultValue({ formData: this.data, prePath: options.prePath })
          set(this.data, path, value)
        } catch {
          // nothing
        }
      }

      if (Array.isArray(value)) {
        field = new ArrayFieldManager({ ...options, path, value, form: this })
      } else {
        field = new FieldManager({ ...options, path, value, form: this })
      }
      this.fieldMap.set(path, field)
    }
    if (rules || computed_wip?.rules) {
      let _rules = rules || []
      if (computed_wip?.rules) {
        _rules = computed_wip?.rules({ field, form: this }) || []
      }
      field.registryValidator(_rules)
    }
    if (effects) field.registryEffects(effects)
    if (related) field.registryRelated(related)

    // 依赖收集
    if (dependencies) {
      dependencies({ form: this, field }).forEach((dep) => {
        if (this.depsMap.has(dep)) {
          this.depsMap.get(dep)?.push(path)
        } else {
          this.depsMap.set(dep, [path])
        }
      })
    }

    return field
  }

  public registryVoidField(options: MercuryForm.UISchema.LayoutUnit) {
    // voidPath 缺省则共享同一个 voidField
    const { voidPath = '__default__' } = options
    let voidField = this.voidFieldMap.get(voidPath)
    if (!voidField) {
      voidField = new VoidFieldManager({ ...options, voidPath, form: this })
      this.voidFieldMap.set(voidPath, voidField)
    }
    return voidField
  }

  public getVoidField(voidPath: string) {
    return this.voidFieldMap.get(voidPath)
  }
  public getField<V = unknown>(path: string) {
    return this.fieldMap.get(path) as FieldManager<V> | undefined
  }

  public setValue(path: string, value: any) {
    let _value = value
    if (Array.isArray(value)) {
      _value = fillArrayItemId(value, this.getField(path)?.arrayItemIdBind)
    }
    set(this.data, path, _value)
  }

  public getData() {
    return this.data
  }

  public getEncodeData(options?: { removeTempProp?: boolean }) {
    return this.dataEncode(options)
  }
  public getValueByPath(path: string) {
    return get(this.data, path)
  }

  /**
   * @description 用于当 data 类型为 array 时，移除数组项
   */
  public removeTabItem(options: { index: number }) {
    const { index } = options
    this.data.splice(index, 1)
    Array.from(this.fieldMap).forEach(([path, field]) => {
      const [, fieldIndex] = path.match(/\[(\d+)\]/) || []
      if (Number(fieldIndex) >= index) {
        this.fieldMap.delete(path)
        if (Number(fieldIndex) > index) {
          field.prePath = field.prePath?.replace(/\[\d+\]/, `[${Number(fieldIndex) - 1}]`)
          field.path = field.path?.replace(/\[\d+\]/, `[${Number(fieldIndex) - 1}]`)
          this.fieldMap.set(field.path, field)
        }
      }
    })
  }
  public pushTabItem(item: any) {
    let dataList = this.getEncodeData()
    if (!Array.isArray(dataList)) {
      // 兼容 UI 展示是数组，但实际数据是 Map 的情况，比如「送礼关联抽奖」
      dataList = this.getData()
    }
    this.dataDecode([...dataList, item])
  }

  // -------------------- Validate --------------------
  public get errorFelids() {
    return Array.from(this.fieldMap.values()).filter((i) => i.status === 'error')
  }
  public async validate(path: string, options: Parameters<MercuryForm.Field.Validator>[1] = {}) {
    const field = this.fieldMap.get(path)
    if (!field) return true
    const valid = field.validateImpl(this.onValidate, options)
    if (field.prePath) this.fieldMap.get(field.prePath.replace(/\[\d+\]$/, ''))?.validateImpl(this.onValidate, options)
    return valid
  }

  public async validateForm() {
    const ret = await Promise.all(Array.from(this.fieldMap.values()).map((field) => this.validate(field.path)))
    logger.log(
      'error fields',
      Array.from(this.fieldMap.values())
        .filter((f) => f.status === 'error')
        .reduce((acc, cur) => ({ ...acc, [cur.path]: cur }), {})
    )
    logger.log(
      'warning fields',
      Array.from(this.fieldMap.values())
        .filter((f) => f.status === 'warning')
        .reduce((acc, cur) => ({ ...acc, [cur.path]: cur }), {})
    )
    return ret.every(Boolean)
  }

  public getFelidsByStatus(status: MercuryForm.Field.Status, filter?: { path?: string; prePath?: string }) {
    return Array.from(this.fieldMap.values()).filter((f) => {
      if (f.status !== status) return false
      if (filter?.path && f.path !== filter.path) return false
      if (filter?.prePath && !f.path.startsWith(filter.prePath)) return false
      return true
    })
  }
}
