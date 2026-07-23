import './index.less'

import { Col, Row } from 'antd'
import { memo } from 'react'

import Layout from '@/play-form/FormEngine/ui/Layout'

interface Props {
  schema: MercuryForm.UISchema.Schema
  dataStr: string
  errorCount: number
  tabIndex?: number
  isTabs?: boolean
}

const Sections: React.FC<Props> = memo(
  ({ schema, isTabs = false, tabIndex = 0 }) => {
    const renderSection = (section: MercuryForm.UISchema.Section, key: string, index?: number) => {
      return (
        <div className="p-3 mb-5 bg-gray-50" key={key} id={key}>
          <div className="text-lg font-bold">{`${section.label}${section.desc || ''}`}</div>
          <Layout {...section} prePath={index === undefined ? undefined : `[${index}]`} key={key}></Layout>
        </div>
      )
    }

    return (
      <Row className="max-w-full h-full flex-nowrap overflow-auto">
        <Col className="flex-1 overflow-auto">
          {schema.sections.map((section, index) => renderSection(section, `${schema.key}_${tabIndex}_${index}`, isTabs ? tabIndex : undefined))}
        </Col>
        <Col className="shrink-0">
          {schema.sections.map((section, index) => {
            return (
              <div
                className="pl-4 mb-2 hover:text-blue-500 cursor-pointer"
                key={index}
                onClick={() => {
                  document.getElementById(`${schema.key}_${tabIndex}_${index}`)?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                {section.label}
              </div>
            )
          })}
        </Col>
      </Row>
    )
  },
  (props: Props, nextProps: Props) => {
    // 数据且错误数量无变更时不更新
    return props.dataStr === nextProps.dataStr && props.errorCount === nextProps.errorCount
  }
)

export default Sections
