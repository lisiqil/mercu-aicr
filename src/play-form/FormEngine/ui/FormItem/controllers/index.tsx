import { useAsyncEffect, useMount, useSetState, useUnmount } from 'ahooks'
import { Input, InputNumber, InputNumberProps, Radio, Switch } from 'antd'
import classNames from 'classnames'
import dayjs from 'dayjs'
import decimal from 'decimal.js'
import { get, omit } from 'lodash'
import { useContext } from 'react'

import { InstanceContext } from '../../../core/FormManager'

import List from './List'
import Table from './Table'
import Upload from './Upload'

type Props = MercuryForm.UISchema.Controller & { field: any; basis?: number }
interface State {
  value: any
  datePickerDropdownVisible: boolean
  selectDropdownVisible: boolean
}

const ControllerRenderer: React.FC<Props> = (props) => {
  const { uiProps, ...propsOmitAntd } = props
  const [state, setState] = useSetState<State>({
    value: propsOmitAntd.field.value,
    datePickerDropdownVisible: false,
    selectDropdownVisible: false
  })

  const form = useContext(InstanceContext)

  const controllerClass = 'play-form-controller'
  const controllerStatusClass = `play-form-controller__status-${propsOmitAntd.field.status}`
  const controllerWidthClass = props.basis === 180 ? 'w-[180px]' : 'w-60'
  const antdControllerClass = classNames(controllerClass, controllerStatusClass, controllerWidthClass)
  const isReadOnly = propsOmitAntd.defaultInteraction === 'readOnly'

  let { disabled } = propsOmitAntd.field.computedRelated()
  if (propsOmitAntd.computed_wip?.disabled) {
    disabled = propsOmitAntd.computed_wip.disabled({ value: state.value, form, field: props.field })
  }
  disabled = disabled || uiProps?.disabled

  useAsyncEffect(async () => {
    propsOmitAntd.field.registryHooks('onChange', {
      func: (value: any) => setState({ value }),
      // 同一个 field 可能存在多个 interaction 的控件，需要区分 uuid
      uuid: `setState_${propsOmitAntd.defaultInteraction || 'normal'}`
    })
  }, [propsOmitAntd.field])

  useMount(() => {
    props.field.connect()
  })

  useUnmount(() => {
    props.field.unConnect()
  })

  if (isReadOnly) {
    if (propsOmitAntd.readOnlyRenderer) return propsOmitAntd.readOnlyRenderer(props.field.value, { form, field: props.field })
    return <ReadOnlyRenderer {...propsOmitAntd} value={props.field.value} />
  }

  switch (propsOmitAntd.controller) {
    case 'list':
      return <List {...uiProps} {...propsOmitAntd} className={controllerClass} />
    case 'table':
      return <Table {...uiProps} {...propsOmitAntd} className={controllerClass} />
    case 'upload':
      return <Upload {...uiProps} {...propsOmitAntd} value={state.value} className={antdControllerClass} />
    // Antd 输入控件
    default: {
      const baseProps = {
        ...uiProps,
        ...omit(propsOmitAntd, ['valueType', 'prePath', 'formatMode', 'suffixMode', 'defaultInteraction', 'hiddenPath', 'dependencies']),
        disabled: propsOmitAntd.field.interaction === 'disabled' || disabled
      }
      switch (propsOmitAntd.controller) {
        case 'input':
          return (
            <Input
              placeholder="请输入文本"
              allowClear
              {...baseProps}
              className={antdControllerClass}
              value={state.value}
              onChange={(e) => propsOmitAntd.field.setValue(e.target.value)}
            />
          )
        case 'textarea':
          return (
            <Input.TextArea
              placeholder="请输入文本"
              allowClear
              {...baseProps}
              className={antdControllerClass}
              value={state.value}
              onChange={(e) => propsOmitAntd.field.setValue(e.target.value)}
            />
          )
        case 'input-number': {
          const percent = propsOmitAntd.formatMode === 'percent'
          // 服务器概率配置约定精度到千分位
          const precisionNum = 1000
          // @ts-ignore
          const percentConfig: Partial<InputNumberProps<number>> = percent
            ? {
                suffix: '%',
                min: 0,
                max: 100 * precisionNum,
                formatter: (value) => (!value && value !== 0 ? '' : new decimal(value).div(precisionNum).toString()),
                parser: (value) => (value ? new decimal(value).mul(precisionNum).toNumber() : undefined)
              }
            : {}

          let dynamicSuffix
          if (propsOmitAntd.suffixMode === 'secondToHour') {
            dynamicSuffix = state.value ? `秒（${(state.value / 3600).toFixed(Number(state.value % 3600 !== 0))}小时）` : '秒'
          }

          return (
            <InputNumber
              placeholder="请输入数值"
              controls={false}
              suffix={dynamicSuffix}
              precision={0}
              min={-999999999}
              max={999999999}
              {...percentConfig}
              {...baseProps}
              className={antdControllerClass}
              value={state.value}
              onChange={(val) => propsOmitAntd.field.setValue(val === null ? undefined : val)}
            />
          )
        }
        case 'radio': {
          return (
            <div className="inline-flex items-center h-8">
              <Radio.Group
                {...baseProps}
                className={controllerStatusClass}
                value={state.value}
                onChange={(e) => propsOmitAntd.field.setValue(e.target.value)}
              />
            </div>
          )
        }
        case 'switch':
          return (
            <div className={classNames(controllerWidthClass, 'inline-flex items-center h-8')}>
              <Switch {...baseProps} value={state.value} onChange={(checked) => propsOmitAntd.field.setValue(checked)} />
            </div>
          )
        default:
          return <div>/</div>
      }
    }
  }
}

const ReadOnlyRenderer: React.FC<MercuryForm.UISchema.Controller & { field: any; value: any }> = ({ field, value, ...props }) => {
  const { controller, uiProps, readOnlyValueMap } = props

  switch (controller) {
    case 'upload':
      return <Upload field={field} value={value} defaultInteraction="readOnly" {...omit(props, ['uiProps'])} />
    case 'list':
      return <List field={field} defaultInteraction="readOnly" {...props} />
    case 'table':
      return <Table {...uiProps} {...omit(props, ['uiProps'])} field={field} defaultInteraction="readOnly" />
    case 'input':
    case 'textarea':
    case 'input-number': {
      if (readOnlyValueMap && readOnlyValueMap[value]) return <div>{readOnlyValueMap[value]}</div>
      return <div>{[undefined, ''].includes(value) ? '/' : `${uiProps?.prefix || ''}${value}${uiProps?.suffix || ''}`}</div>
    }
    case 'radio':
    case 'select': {
      let options: { label: string; value: string | number | boolean | null }[] = props.uiProps?.options || []
      return <div>{options.find((i) => String(i.value) === String(value))?.label || '/'}</div>
    }
    case 'date-picker':
    case 'switch':
      return <div>{value ? readOnlyValueMap?.['true'] || '是' : readOnlyValueMap?.['false'] || '否'}</div>
    default:
      return <div>/</div>
  }
}

export default ControllerRenderer
