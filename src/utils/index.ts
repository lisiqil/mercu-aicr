import { v4 } from 'uuid'

export function getUUid(len = 1) {
  const uuids = v4().split('-')
  let ret = ''

  for (let i = 0; i < Math.min(uuids.length, len); i++) {
    ret += uuids[i]
  }

  return ret
}

/**
 * @description 将对象的属性按照字母顺序排序
 */
export const createObjectOrderProperty = (obj: any): any => {
  try {
    if (Array.isArray(obj)) return obj.map(createObjectOrderProperty)
    if (typeof obj !== 'object' || obj === null) return obj

    const sortKeys = Object.keys(obj).sort()
    return sortKeys.reduce((acc, key) => {
      acc[key] = createObjectOrderProperty(obj[key])
      return acc
    }, {} as any)
  } catch {
    return obj
  }
}

/** 将数值限制在 [min, max] 区间内 */
export const clamp = (value: number, min: number, max: number) => {
  return Math.max(min, Math.min(max, value))
}

/** 从对象中选取指定字段 */
export const pickKeys = <T extends Record<string, any>, K extends keyof T>(obj: T, keys: K[]) => {
  const result = {} as Pick<T, K>
  keys.forEach((key) => {
    if (key in obj) result[key] = obj[key]
  })
  return result
}

/** 判断值是否为空（null/undefined/空字符串/空数组） */
export const isBlank = (value: unknown) => {
  if (value == null) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}
