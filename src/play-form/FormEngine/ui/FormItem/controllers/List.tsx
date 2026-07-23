import { DeleteOutlined, PlusOutlined, QuestionCircleTwoTone } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import classNames from 'classnames'
import { cloneDeep, get } from 'lodash'
import React, { useContext } from 'react'

import { ARRAY_ITEM_ID, INNER_PATH_KEY, REQUIRED_CLASS } from '../../../const'
import ArrayFieldManager from '../../../core/ArrayFieldManager'
import { InstanceContext } from '../../../core/FormManager'
import Warning from '../../Biz/Warning'
import FormItem from '..'

type Props = Omit<MercuryForm.UISchema.ControllerList, 'controller'> & {
  field: ArrayFieldManager<any[]>
  className?: string
}

const List: React.FC<Props> = ({ field, className, columnsWidth, columns: _columns = [], actions, path, defaultInteraction }) => {
  const COL_CLASS =
    columnsWidth === 180 ? 'flex-1 shrink-0 min-w-[180px] basis-[180px] inline-block' : 'flex-1 shrink-0 min-w-60 basis-60 inline-block'
  const isReadOnly = defaultInteraction === 'readOnly'

  const handleAdd = () => {
    const pos = actions?.add?.insertPosition || Infinity
    field.setValue([...field.value.slice(0, pos), cloneDeep(actions?.add?.defaultValue), ...field.value.slice(pos)], { silent: true })
  }
  const handleDelete = (index: number) => field.removeItem(index)
  const form = useContext(InstanceContext)

  const columns = _columns.filter((i) => {
    if (i.computed_wip?.hidden) {
      return !i.computed_wip.hidden({ form })
    }
    return true
  })

  // ---------------------------------------- Render ----------------------------------------

  if (!field.value) return <Warning propKeys={[field.path]} />
  if (isReadOnly && field.value.length === 0) return <div>/</div>
  // FIXME 暂时只有 primitive 类型的 list 会展示只读态，先这样处理
  if (isReadOnly && field.value.every((i) => typeof i !== 'object')) return <div>{field.value.toString()}</div>

  const renderHeader = () => (
    <div className="flex gap-2">
      {columns.map(({ label, path, tip, desc, rules = [], computed_wip, hiddenPath }) => {
        let _rules = rules
        if (computed_wip?.rules) {
          _rules = computed_wip?.rules({ field, form }) || []
        }
        const required = _rules.find((i) => i.preset === 'required')

        return (
          <div className={COL_CLASS} key={path}>
            <div className={classNames('relative', { [REQUIRED_CLASS]: required })}>
              <span>{label}</span>
              {tip && (
                <Tooltip placement="right" title={tip}>
                  <QuestionCircleTwoTone className="ml-1" />
                </Tooltip>
              )}
            </div>
            {!hiddenPath && <div>{desc || path.split('.').at(-1)}</div>}
          </div>
        )
      })}
    </div>
  )

  const renderRow = (row: any, index: number) => {
    let deleteDisabled = actions?.delete?.noEmpty && field.value.length < 2
    if (actions?.delete?.computed_wip?.disabled) {
      deleteDisabled = actions?.delete?.computed_wip?.disabled({ record: row })
    }

    return (
      <div className="flex gap-2" key={get(row, ARRAY_ITEM_ID, `${field.value.length}-${index}`)}>
        {columns.map((column) => {
          const prePath = `${path}[${index}]`
          let joinPath = `${prePath}.${column.path}`
          // 处理 primitive 类型数组的场景
          if (column.path === INNER_PATH_KEY.ARRAY_INDEX) joinPath = prePath
          return (
            <div className={COL_CLASS} key={joinPath}>
              <FormItem {...column} decorator="table-cell" path={joinPath} prePath={prePath} basis={columnsWidth} />
            </div>
          )
        })}
        <div className="h-14 mt-1 absolute right-0" key={get(row, ARRAY_ITEM_ID, `${row}-${index}`)}>
          <DeleteOutlined
            className={deleteDisabled ? 'text-gray-400 cursor-not-allowed' : 'text-red-500 cursor-pointer'}
            onClick={deleteDisabled ? undefined : () => handleDelete(index)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className={classNames(className, 'max-w-full inline-block pr-6 relative')}>
      <div className="flex">
        <div className="overflow-auto">
          {renderHeader()}
          {field.value.map(renderRow)}
        </div>
      </div>
      {actions?.add && (
        <Button className="w-full border-transparent" onClick={handleAdd}>
          <span>
            <PlusOutlined />
            &nbsp;&nbsp;{actions.add.label}
          </span>
        </Button>
      )}
    </div>
  )
}

export default List
