import { QuestionCircleTwoTone } from '@ant-design/icons'
import { Col, Row, Tooltip } from 'antd'
import { useContext, useEffect, useState } from 'react'

import { InstanceContext } from '@/play-form/FormEngine/core/FormManager'

import FormItem from '../FormItem'

const Group: React.FC<MercuryForm.UISchema.GroupProps> = (props) => {
  const { prePath, label, rows, items, tip, voidPath } = props
  const [rowConfig, setRowConfig] = useState<{ key: string; items: Array<MercuryForm.UISchema.Controller & { key: string }> }[]>([])
  const form = useContext(InstanceContext)
  const voidField = form.registryVoidField({ ...props, voidPath: prePath && voidPath ? `${prePath}.${props.voidPath}` : voidPath })
  const { visible } = voidField.computedRelated()
  const exist = voidField.exist

  useEffect(() => {
    items?.forEach((i, index) => {
      if (!i.key) i.key = `item-${index}`
    })
    const _rows: any[] = []

    if (!rows || rows.length <= 1) {
      _rows.push({ key: 0, items: items || [] })
    } else {
      let count = 0
      for (let i = 0; i < rows.length; i++) {
        count += rows[i]
        _rows.push({
          key: i,
          items: items?.slice(count - rows[i], count) || []
        })
      }
    }
    setRowConfig(_rows)
  }, [rows, items])

  if (!visible || !exist) return null

  return (
    <>
      <div className="text-base font-bold mb-1">
        <span>{label}</span>
        {tip && (
          <Tooltip placement="right" title={tip}>
            <QuestionCircleTwoTone className="ml-1" />
          </Tooltip>
        )}
      </div>
      {rowConfig.map((row) => (
        <Row className="w-full" gutter={20} key={row.key}>
          {row.items.map((item, index) => {
            const props = { ...item }
            if (prePath) {
              props.path = `${prePath}.${props.path}`
              props.prePath = prePath
            }

            if (props.visible === 'hidden') return null
            if (item.computed_wip?.exist !== undefined && !item.computed_wip?.exist({ form, prePath })) return null

            return (
              <Col key={props.key} flex={index === row.items.length - 1 ? 1 : undefined}>
                <FormItem {...props} />
              </Col>
            )
          })}
        </Row>
      ))}
    </>
  )
}

export default Group
