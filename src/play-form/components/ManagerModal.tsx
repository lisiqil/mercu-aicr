import { useSetState } from 'ahooks'
import { Checkbox, Col, Modal, Row, Tooltip } from 'antd'
import { forwardRef, useImperativeHandle } from 'react'

import { PLAY_FORM_CONFIG } from '../schemas'

export interface Ref {
  open: (options: { checkedPlayForm: string[]; oldPlayFormKeys: string[] }) => void
}

interface Props {
  onSave: (checkedKeys: string[]) => void
}

interface State {
  visible: boolean
  checkedKeys: string[]
  disabledKeys: string[]
}

const ManagerModal = forwardRef<Ref, Props>(function ({ onSave }, ref) {
  const [{ visible, checkedKeys, disabledKeys }, setState] = useSetState<State>({
    visible: false,
    checkedKeys: [],
    disabledKeys: []
  })

  const closeModal = () => setState({ visible: false })
  const dataSource = Object.values(PLAY_FORM_CONFIG).map((i) => ({ key: i.value, title: i.label, disabled: disabledKeys.includes(i.value) }))

  const onChange = (nextTargetKeys: string[]) => {
    setState({
      checkedKeys: [...nextTargetKeys].sort((a, b) => {
        const aIndex = dataSource.findIndex((i) => i.key === a)
        const bIndex = dataSource.findIndex((i) => i.key === b)
        return aIndex - bIndex
      })
    })
  }

  const onOk = () => {
    onSave(checkedKeys.map(String))
    closeModal()
  }

  useImperativeHandle(ref, () => ({
    open: ({ checkedPlayForm, oldPlayFormKeys }) => {
      setState({ visible: true, checkedKeys: [...checkedPlayForm], disabledKeys: [...oldPlayFormKeys] })
    }
  }))

  return (
    <Modal title="玩法管理" open={visible} centered onOk={onOk} onCancel={closeModal} destroyOnClose width={500}>
      <Checkbox.Group value={checkedKeys} className="mt-4 mb-4" onChange={onChange}>
        <Row>
          {dataSource.map((item) => {
            const title = item.disabled ? '存在「不兼容的旧版玩法」或「不支持的玩法模式」，如需使用新版玩法，请前往「配置表」删除后再新增' : ''
            return (
              <Col key={item.key} span={12}>
                <Checkbox value={item.key} disabled={item.disabled} className="mb-4">
                  <Tooltip title={title}>{item.title}</Tooltip>
                </Checkbox>
              </Col>
            )
          })}
        </Row>
      </Checkbox.Group>
    </Modal>
  )
})

export default ManagerModal
