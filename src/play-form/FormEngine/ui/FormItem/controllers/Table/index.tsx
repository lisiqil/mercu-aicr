import { PlusOutlined } from '@ant-design/icons'
import type { DragEndEvent } from '@dnd-kit/core'
import { useSetState } from 'ahooks'
import type { TableColumnGroupType, TableColumnsType, TableColumnType } from 'antd'
import { Button, Popconfirm, Switch, Table as ATable } from 'antd'
import classNames from 'classnames'
import { cloneDeep, omit, uniq } from 'lodash'
import React, { useContext } from 'react'

import { DragHandle, Row, SortableWrapper } from '@/components/Sortable'

import { ARRAY_ITEM_ID } from '../../../../const'
import ArrayFieldManager from '../../../../core/ArrayFieldManager'
import { InstanceContext } from '../../../../core/FormManager'
import Warning from '../../../Biz/Warning'
import Layout from '../../../Layout'
import FormItem from '../..'

type R = Record<string, any>
type Props = Omit<MercuryForm.UISchema.ControllerTable, 'controller'> & {
  field: ArrayFieldManager<R[]>
  className?: string
}

const Table: React.FC<Props> = ({ columns, path, actions, expand, field, className, rules, arrayItemIdBind, sortable }) => {
  const form = useContext(InstanceContext)
  const uniqRule = rules?.find((i) => i.preset === 'arrayUniqKey')
  const uniqKey = uniqRule && uniqRule.preset === 'arrayUniqKey' && uniqRule.prop

  const checkUniqKey = (val: any) => {
    if (uniqKey && field.status === 'error') {
      const valCount = field.value.filter((i) => i[uniqKey] === val).length
      return valCount === 1
    }
    return true
  }
  const handleAdd = (record: R) => {
    field.setValue([...field.value, cloneDeep(record)])
    if (!state.activeSort) setState({ expandedRowKeys: [field.value.at(-1)?.[ARRAY_ITEM_ID]] })
  }
  const handleDelete = (index: number) => field.removeItem(index)
  const transformColumns = ({ columns, hideActions }: Pick<Props, 'columns'> & { hideActions?: Boolean }): TableColumnsType<R> => {
    const ret = columns
      .filter((column) => {
        const col = column as MercuryForm.UISchema.ControllerBase
        if (col.computed_wip?.exist) {
          return col.computed_wip.exist({ form, prePath: field.prePath })
        }
        return true
      })
      .map((column) => {
        let antdColumn: TableColumnType<R> | TableColumnGroupType<R> = {}

        if ('path' in column) {
          antdColumn = {
            title: column.renderLabel?.({ field }) || column.label,
            dataIndex: column.path,
            align: 'center',
            ...column.columnProps,
            render(_, record, index) {
              const recordColumn = {
                ...column,
                ...(column.recordComputed?.({ record: field.value?.[index] }) || {})
              }

              const prePath = `${path}[${index}]`
              const joinPath = `${prePath}.${recordColumn.path}`
              const hasUniqKeyError = uniqKey === recordColumn.path && !checkUniqKey(record[uniqKey])
              const hasError = form.getFelidsByStatus('error', { path: joinPath }).length > 0

              return (
                <FormItem
                  key={joinPath}
                  className={classNames({ 'text-red-500 text-bold': field.interaction === 'normal' && (hasError || hasUniqKeyError) })}
                  defaultInteraction="readOnly"
                  {...recordColumn}
                  decorator="table-cell"
                  path={joinPath}
                  prePath={prePath}
                />
              )
            }
          }
        } else if (column.children) {
          antdColumn = {
            title: column.renderLabel?.({ field }) || column.label,
            align: 'center',
            ...column.columnProps,
            children: transformColumns({ columns: column.children, hideActions: true })
          }
        }
        return antdColumn
      })

    if (!hideActions) {
      if (actions && (Reflect.has(actions, 'copy') || Reflect.has(actions, 'delete'))) {
        ret.push({
          title: '操作',
          dataIndex: '_action',
          align: 'center',
          width: 80,
          render(_, record, index) {
            return (
              <>
                {Reflect.has(actions, 'copy') && (
                  <Button
                    type="link"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAdd(omit(record, [ARRAY_ITEM_ID, arrayItemIdBind || '']))
                    }}
                  >
                    {actions.copy?.label}
                  </Button>
                )}
                {Reflect.has(actions, 'delete') && (!actions.delete?.noEmpty || field.value.length > 1) && (
                  <Popconfirm
                    title="是否删除配置项?"
                    disabled={!actions.delete?.confirm}
                    onConfirm={() => handleDelete(index)}
                    onCancel={(e) => e?.stopPropagation()}
                    okType="danger"
                    okText="删除"
                  >
                    <Button
                      type="text"
                      danger
                      onClick={(e) => {
                        e.stopPropagation()
                        if (actions.delete?.confirm) return
                        handleDelete(index)
                      }}
                    >
                      {actions.delete?.label}
                    </Button>
                  </Popconfirm>
                )}
              </>
            )
          }
        })
      }
    }
    return ret
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (active.id !== over?.id) {
      const activeIndex = field.value.findIndex((record) => record[ARRAY_ITEM_ID] === active?.id)
      const overIndex = field.value.findIndex((record) => record[ARRAY_ITEM_ID] === over?.id)
      if (overIndex !== -1) field.moveItem(activeIndex, overIndex)
    }
  }

  const [state, setState] = useSetState<{ expandedRowKeys: string[]; activeSort: boolean }>({
    expandedRowKeys: [],
    activeSort: false
  })

  const cols = transformColumns({ columns })

  if (!field.value) return <Warning propKeys={[field.path]} />

  return (
    <div className={className}>
      <SortableWrapper onDragEnd={onDragEnd} items={field.value?.map((i) => i[ARRAY_ITEM_ID])}>
        <ATable
          columns={cols}
          expandable={
            expand?.layout
              ? {
                  expandedRowKeys: state.expandedRowKeys,
                  expandRowByClick: !state.activeSort,
                  expandedRowClassName: () => 'bg-gray-100',
                  onExpand: (expanded, record) => {
                    if (state.activeSort) return
                    let nextExpandedRowKeys = [...state.expandedRowKeys]
                    if (expanded) nextExpandedRowKeys.push(record[ARRAY_ITEM_ID])
                    else nextExpandedRowKeys = nextExpandedRowKeys.filter((i) => i !== record[ARRAY_ITEM_ID])
                    setState({ expandedRowKeys: uniq(nextExpandedRowKeys) })
                  },
                  expandedRowRender: (_, index) => <Layout prePath={`${path}[${index}]`} layout={expand.layout}></Layout>,
                  columnTitle: sortable ? (
                    <div style={{ minWidth: 57, textAlign: 'center' }}>
                      <Switch
                        checkedChildren="排序"
                        unCheckedChildren="排序"
                        checked={state.activeSort}
                        onChange={(activeSort) => setState({ activeSort, expandedRowKeys: [] })}
                      />
                    </div>
                  ) : undefined,
                  columnWidth: 57,
                  expandIcon: state.activeSort ? () => <DragHandle /> : undefined
                }
              : undefined
          }
          dataSource={field.value}
          rowKey={ARRAY_ITEM_ID}
          components={{ body: { row: Row } }}
          pagination={false}
          bordered
        />
      </SortableWrapper>
      {actions?.add && (
        <Button className="w-full mt-3 border-transparent" onClick={() => handleAdd(actions.add?.defaultValue!)}>
          <span>
            <PlusOutlined />
            &nbsp;&nbsp;{actions.add.label}
          </span>
        </Button>
      )}
    </div>
  )
}

export default Table
