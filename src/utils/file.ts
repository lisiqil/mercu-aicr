import { useEnvStore } from '@/store/env'
import { message } from 'antd'
import axios from 'axios'
import { utils, writeFile } from 'xlsx'

export const readFile = (file: File) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsArrayBuffer(file)

    reader.onload = () => {
      resolve(reader.result)
    }
    reader.onerror = () => {
      reject(reader.error)
    }
  })

/** 将字节数格式化为可读文件大小 */
export const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  // 超过 1MB 时直接按 KB 换算结果标注为 MB
  return `${(size / 1024).toFixed(1)} MB`
}

export const downloadFile = (data: any[], fileName: string) => {
  const sheet = utils.json_to_sheet(data)
  const wb = utils.book_new()
  utils.book_append_sheet(wb, sheet) // 工作簿名称
  writeFile(wb, fileName)
}

export const uploadImageWithCompress = async (file: File) => {
  const param = new FormData()
  const { isWePlay } = useEnvStore.getState()

  param.append('type', isWePlay ? 'com' : 'cn')
  param.append('dir', `/builder`)
  param.append('file', file)
  param.append('quality', '80')
  param.append('imgType', 'png')

  try {
    const res: any = await axios.post('https://page-center-api-activity.wepieoa.com/whiteToolkit/upload', param, {
      timeout: 60000,
      headers: {
        'Content-Type': 'multipart/form-data',
        'X-Token': 'gwsX2qX1qFutfAIN0u3q2q8JgYW5OBld'
      }
    })

    return res.data.data
  } catch (err) {
    console.error(err)
    message.error(String(err))
    return []
  }
}

// 校验图片宽高
export const imageSizeCheck = async (file: File, width: number, height: number) => {
  return new Promise((resolve) => {
    const URL = window.URL || window.webkitURL
    const img = new Image()
    img.src = URL.createObjectURL(file)
    img.addEventListener('load', function () {
      const valid = img.width === width && img.height === height
      resolve(valid)
    })
  })
}

// 文件类型校验
export const fileTypeCheck = (file: File, allowTypes: string[]) => {
  let result
  const fileName = file.name
  const postfix = fileName.substring(fileName.lastIndexOf('.')).toUpperCase()
  if (allowTypes.indexOf(postfix) < 0) {
    result = false
  } else {
    result = true
  }
  return result
}
