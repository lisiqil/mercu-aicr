import { cloneDeep, set } from 'lodash'
import { ARRAY_ITEM_ID } from '../const'

/**
 * 补齐 array 数据 id 属性名，基于约定默认为 ARRAY_ITEM_ID
 */
export default function fillArrayItemId<T extends Record<string, any>>(
  value: Array<T>,
  arrayItemIdBind?: string,
  arrayItemIdType?: 'number' | 'string'
) {
  if (!Array.isArray(value)) throw new Error('type is not array')

  let _value = cloneDeep(value)
  _value = fillArrayItemIdImpl(_value, ARRAY_ITEM_ID)
  if (arrayItemIdBind) _value = fillArrayItemIdImpl(_value, arrayItemIdBind, arrayItemIdType)
  return _value as Array<T & { [x: string]: number }>
}

function fillArrayItemIdImpl<T extends Record<string, any>>(value: Array<T>, idKey: string, idType?: 'number' | 'string') {
  if (!Array.isArray(value)) throw new Error('type is not array')

  const _value = cloneDeep(value)

  if (_value.every((i) => typeof i === 'object' && i !== null)) {
    let maxId = _value.reduce((max, cur) => Math.max(Number(cur[idKey]) || 0, max), 0)
    _value.forEach((item) => {
      if (!Reflect.has(item, idKey) || Number.isNaN(+item[idKey])) {
        set(item, idKey, idType === 'string' ? String(++maxId) : ++maxId)
      } else {
        maxId = Math.max(maxId, Number(item[idKey]))
      }
    })
  }

  return _value as Array<T & { [x: string]: number }>
}
