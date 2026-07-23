import './index.less'

import { CloseOutlined, CopyOutlined } from '@ant-design/icons'
import { useAsyncEffect, useSetState } from 'ahooks'
import { Badge, Col, Popconfirm, Row, Spin, Tabs, Tooltip } from 'antd'
import { cloneDeep, get, omit } from 'lodash'
import { forwardRef, memo, useImperativeHandle } from 'react'

import FormManager, { InstanceContext } from '@/play-form/FormEngine/core/FormManager'
// Layout 渲染表单的组件
import Layout from '@/play-form/FormEngine/ui/Layout'

import { ARRAY_ITEM_ID, INNER_PATH_KEY } from './const'
import Sections from './Sections'
import fillArrayItemId from './utils/fillArrayItemId'

/** 组件接口
 *
 * - schema：表单的配置定义，包含字段类型、布局、默认数据等信息
 * - initData：初始化表单的数据
 * - handleUpdateInValidate：用于处理表单校验结果的回调，汇总每个表单的错误数量
 * */
interface Props {
  schema: MercuryForm.UISchema.Schema
  initData: Array<{ [x: string]: any }> | Record<string, any>
  handleUpdateInValidate: (type: MercuryForm.UISchema.Schema['key'], count: number) => void
}

interface State {
  form?: FormManager
  formKey: number
  activeTab: string
  formErrorCountMap: Record<string | number, number>
}

/** FormEngine 是一个基于配置驱动的表单组件，组件主要功能
 *
 * 1、动态渲染表单内容，根据传入的 schema 和 initData 生成表单
 * 2、支持数组类型的表单，通过 Tabs 管理每个表单项
 * 3、支持表单验证、动态增删表单项以及数据编码
 * 4、提供外部控制接口（ useImperativeHandle ），支持数据验证、编码和表单实例操作
 */
const FormEngine = memo(
  forwardRef<any, Props>(({ schema, initData, handleUpdateInValidate }, ref) => {
    /** 状态管理 -- 组件内部状态通过 useSetState 管理
     *
     * - form：表单实例，由 FormManager 管理
     * - formKey：用于强制刷新表单的关键值
     * - activeTab：当前激活的数组表单项（仅当表单类型为数组时）
     * - formErrorCountMap：用于记录每个表单项的错误数量
     * */
    const [state, setState] = useSetState<State>({
      activeTab: '',
      formKey: Date.now(),
      formErrorCountMap: {}
    })

    const isArrayPlayForm = schema.type === 'array'
    const isArrayWithoutTabsPlayForm = schema.type === 'array-without-tabs'

    const updateTotalInValidate = (countMap: Record<string, number>) => {
      handleUpdateInValidate(
        schema.key,
        Object.values(countMap).reduce((pre, acc) => pre + acc, 0)
      )
    }

    /** 表单初始化
     *
     * - 创建表单实例 FormManager，初始化数据和校验逻辑
     * - 如果表单是数组类型，会自动切换到第一个表单项的 Tab
     * - 校验逻辑（onValidate）：根据表单类型（普通表单或数组类型）记录错误字段，并更新 formErrorCountMap
     * - 通过 setState 触发组件重新渲染，确保状态同步
     * */
    const initFormData = (data: { [x: string]: any }) => {
      const nextForm = new FormManager(
        data,
        {
          onValidate(errorFelids: any[], data: { [x: string]: { [x: string]: any } }) {
            let nextCountMap: Record<string, number> = { default: errorFelids.length }
            if (isArrayPlayForm) {
              nextCountMap = errorFelids.reduce<Record<number, number>>((pre: { [x: string]: number }, acc: { path: any }) => {
                const { path } = acc
                const index = get(/\[(\d+)\]/.exec(path), '[1]', 0)
                const id = data[index][ARRAY_ITEM_ID]
                if (pre[id]) pre[id]++
                else pre[id] = 1
                return pre
              }, {})
            }
            // FIXME 这里会导致 Form 的重载，联动依赖重载，但 List 在基础类型输入的场景下会导致只能一个字符一个字符输入（如果是对象数组的某一个字段则没有这个问题）
            setState({ formErrorCountMap: nextCountMap })
            updateTotalInValidate(nextCountMap)
          }
        },
        schema,
        (form: { getData: () => any }) => {
          const _data = form.getData()
          if (isArrayPlayForm && Array.isArray(_data) && !_data.find((i: any) => String(i[ARRAY_ITEM_ID]) === state.activeTab) && _data[0]) {
            setState({ activeTab: String(_data[0][ARRAY_ITEM_ID]) })
          }
        }
      )

      setState({ form: nextForm, formKey: Date.now() })
    }

    const handleEdit = (action: 'add' | 'remove' | 'copy', index: number) => {
      if (!isArrayPlayForm) return

      let nextActiveTab = state.activeTab
      let dataList = state.form!.getEncodeData()
      if (!Array.isArray(dataList)) {
        // 兼容 UI 展示是数组，但实际数据是 Map 的情况，比如「送礼关联抽奖」
        dataList = state.form!.getData()
      }

      if (['add', 'copy'].includes(action)) {
        const defaultFormData = schema.defaultFormData({ formData: dataList })
        const rawItem = omit(cloneDeep(action === 'add' ? defaultFormData[0] : dataList[index]), [
          ARRAY_ITEM_ID,
          schema.itemConfig?.arrayItemIdBind || ''
        ])
        const item = fillArrayItemId([...dataList, rawItem], schema.itemConfig?.arrayItemIdBind, schema.itemConfig?.arrayItemIdType).at(-1)
        state.form?.pushTabItem(item)
        nextActiveTab = String(item[ARRAY_ITEM_ID])
      } else if ('remove' === action) {
        state.form?.removeTabItem({ index })
        nextActiveTab = String(state.form!.getData().at(-1)?.[ARRAY_ITEM_ID])
      }
      setState({ activeTab: nextActiveTab, formKey: Date.now() })
    }

    useImperativeHandle(
      ref,
      () => ({
        encode: () => {
          if (isArrayWithoutTabsPlayForm) return state.form!.getEncodeData()[INNER_PATH_KEY.ROOT]
          return state.form!.getEncodeData({ removeTempProp: true })
        },
        validate: async () => {
          await state.form!.validateForm()
          return state.form!.errorFelids.length === 0
        },
        form: state.form
      }),
      [isArrayWithoutTabsPlayForm, state.form]
    )

    useAsyncEffect(async () => {
      // initData 发生变化一般是导入场景，直接重置 form
      initFormData(initData)
    }, [initData])

    // -------------------- Render --------------------
    if (!state.form) return <Spin className="w-full pt-60" size="large" />

    const renderSection = (section: MercuryForm.UISchema.Section, key: string, index?: number) => {
      return (
        <div className="p-3 mb-5 bg-gray-50" key={key} id={key}>
          <div className="text-lg font-bold">{`${section.label}${section.desc || ''}`}</div>
          <Layout {...section} prePath={index === undefined ? undefined : `[${index}]`} key={key}></Layout>
        </div>
      )
    }

    const renderSections = (tabIndex: number, isTabs: boolean = false) => {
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
    }

    const renderTabs = () => {
      if (!isArrayPlayForm) return null

      const dataList = state.form!.getData()
      const dataLength = dataList.length

      if (!schema.itemConfig) return renderSections(0, true)

      return (
        <Tabs
          className="play-form-engine__tabs h-full"
          type="editable-card"
          activeKey={state.activeTab}
          onChange={(key) => setState({ activeTab: key })}
          onEdit={(_, action) => handleEdit(action, 0)}
          items={dataList.map((data: any, index: number) => {
            const copyable = String(data[ARRAY_ITEM_ID]) === String(state.activeTab)
            const closable = copyable && dataLength > 1
            const errorCount = state.formErrorCountMap[data[ARRAY_ITEM_ID]]
            const label = data[schema.itemConfig?.labelProp || ''] || `${schema.itemConfig?.label}${index + 1}`
            return {
              label: (
                <div className="flex items-center">
                  <span>{label.length > 10 ? `${label.slice(0, 10)}...` : label}</span>
                  {Boolean(errorCount) && <Badge count={errorCount} size="small" className="ml-1" />}
                  {copyable && (
                    <Tooltip title={schema.itemConfig?.copyTips || '复制当前选中配置'}>
                      <CopyOutlined
                        onClick={() => handleEdit('copy', index)}
                        className="ml-1 text-gray-400 hover:text-gray-500"
                        style={{ marginRight: 0 }}
                      />
                    </Tooltip>
                  )}
                  {closable && (
                    <Popconfirm title="确定删除吗？" onConfirm={() => handleEdit('remove', index)} okType="danger" okText="删除" cancelText="取消">
                      <CloseOutlined className="ml-1 text-gray-400 hover:text-gray-500" />
                    </Popconfirm>
                  )}
                </div>
              ),
              key: String(data[ARRAY_ITEM_ID]),
              children: <Sections schema={schema} isTabs={true} tabIndex={index} dataStr={JSON.stringify(data)} errorCount={errorCount} />,
              forceRender: true,
              closable: false
            }
          })}
        />
      )
    }

    return (
      <div className="play-form-engine h-full">
        <InstanceContext.Provider value={state.form} key={state.formKey}>
          {isArrayPlayForm ? (
            renderTabs()
          ) : (
            <Sections schema={schema} dataStr={JSON.stringify(state.form!.getData())} errorCount={state.formErrorCountMap.default} />
          )}
        </InstanceContext.Provider>
      </div>
    )
  }),
  (props: Props, nextProps: Props) => {
    return props.initData === nextProps.initData
  }
)

export default FormEngine
