import { Input, Upload as AUpload } from 'antd'
import React from 'react'

import Image from '@/components/Image'
import { uploadImageWithCompress } from '@/utils/file'

import FieldManager from '../../../core/FieldManager'

const { Dragger } = AUpload

type Props = Omit<MercuryForm.UISchema.ControllerBase, 'controller' | 'path'> & {
  field: FieldManager<string>
  value?: string
  className?: string
}

const Upload: React.FC<Props> = (props) => {
  const handleInputChange = (val: string) => {
    props.field.setValue(val)
  }

  const handleUpdate = async (file: File) => {
    const res = await uploadImageWithCompress(file)
    props.field.setValue(res?.url)
    return false
  }

  if (props.defaultInteraction === 'readOnly') return props.value ? <Image height={40} src={props.value}></Image> : <>/</>

  return (
    <div className={props.className}>
      <div className="flex items-center mb-2">
        <Input value={props.value} onChange={(e) => handleInputChange(e.target.value)} placeholder="可直接填写资源 url（支持png、jpg文件）" />
        {props.value && (
          <span className="h-8 ml-1">
            <Image width={32} src={props.value}></Image>
          </span>
        )}
      </div>
      <Dragger accept={'.png,.jpg'} fileList={[]} beforeUpload={handleUpdate}>
        <p className="text-gray-500">点击或拖拽文件到区域内上传</p>
      </Dragger>
    </div>
  )
}

export default Upload
