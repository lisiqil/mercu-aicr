/** MR 测试改动 */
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
