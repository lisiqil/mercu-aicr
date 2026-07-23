import './index.less'

import { useMemoizedFn, useMount, useSetState } from 'ahooks'
import { Badge, Button, Spin, Tabs } from 'antd'
import { cloneDeep, pick } from 'lodash'
import { useRef } from 'react'

import ManagerModal, { Ref as ManagerModalRef } from './components/ManagerModal'

import { useEnvStore } from '@/store/env'

// import CodeEditor from "./components/CodeEditor";
import FormEngine from "./FormEngine";
import { MOCK_DATA, PLAY_FORM_CONFIG } from './schemas/index'

interface Props {
  loading: boolean
  playFormData: Record<string, any>
}

interface State extends Props {
  // 避免数据错误覆盖
  lastModifyTime: number
  activePlayFormKey?: string
  oldPlayFormKeys: string[]
  originCheckedPlayForm: string[]
  checkedPlayForm: string[] // 选中的玩法类型 ["collect_chip","exchange_store"]
  preCheckedPlayForm: string[]
  playFormInValidateCount: Record<string, number>
}

interface FormEngineRef {
  encode: () => void
  validate: () => boolean
}

const PlayForm: React.FC = () => {
  const { isIframe } = useEnvStore()

  // State 和 Ref
  const [state, setState] = useSetState<State>({
    lastModifyTime: 0,
    loading: true,
    playFormData: isIframe ? {} : MOCK_DATA,
    oldPlayFormKeys: [],
    originCheckedPlayForm: [],
    checkedPlayForm: isIframe ? [] : Object.keys(MOCK_DATA),
    preCheckedPlayForm: [],
    playFormInValidateCount: {}
  })
  const formEngineRefs = useRef<Record<string, null | FormEngineRef>>({})

  const managerModelRef = useRef<ManagerModalRef>(null)

  /** 表单初始化逻辑
   *
   * 功能：
   * - 重置表单数据
   * - 过滤未使用的表单数据
   * - 按配置顺序排序表单类型
   * - 更新 state 的 playFormData 和 checkedPlayForm
   * */
  const resetPlayForm = (playFormData: State['playFormData']) => {
    const playFormFilterDefault = Object.entries(playFormData)
      .filter(([k, v]) => v && PLAY_FORM_CONFIG[k] && PLAY_FORM_CONFIG[k].defaultData !== JSON.stringify(v))
      .sort((a, b) => {
        const aIndex = Object.keys(PLAY_FORM_CONFIG).findIndex((i) => i === a[0])
        const bIndex = Object.keys(PLAY_FORM_CONFIG).findIndex((i) => i === b[0])
        return aIndex - bIndex
      })
      .reduce((pre, [k, v]) => ({ ...pre, [k]: v }), {})

    setState({
      loading: false,
      playFormData: playFormFilterDefault,
      originCheckedPlayForm: Object.keys(playFormFilterDefault),
      checkedPlayForm: Object.keys(playFormFilterDefault)
    })
  }

  const handleModalOpen = () => {
    setState({ preCheckedPlayForm: [...state.checkedPlayForm] })
    managerModelRef.current?.open(pick(state, ['checkedPlayForm', 'oldPlayFormKeys']))
  }

  const handleUpdateInValidate = useMemoizedFn((playFormType: string, count: number) => {
    setState((preState) => {
      if (preState.playFormInValidateCount[playFormType] === count) {
        return {
          playFormInValidateCount: preState.playFormInValidateCount
        }
      }
      return {
        playFormInValidateCount: {
          ...preState.playFormInValidateCount,
          [playFormType]: count
        }
      }
    })
  })

  useMount(async () => {
    const playFormData: State['playFormData'] = {}
    resetPlayForm(playFormData)
  })

  const handleModalOk = (targetKeys: string[]) => {
    const nextPlayFormInValidateCount = { ...state.playFormInValidateCount }
    Object.keys(nextPlayFormInValidateCount).forEach((key) => {
      if (!targetKeys.includes(key)) {
        nextPlayFormInValidateCount[key] = 0
      }
    })

    const nextPlayFormData: Record<string, any> = {}
    Object.keys(PLAY_FORM_CONFIG).forEach((i) => {
      if (!targetKeys.includes(i)) return

      if (state.playFormData[i]) nextPlayFormData[i] = state.playFormData[i]
      else {
        // 不存在才创建一个新的
        nextPlayFormData[i] = cloneDeep(PLAY_FORM_CONFIG[i].schema?.defaultFormData({}))
      }
    })

    let nextActivePlayFormKey = targetKeys[0]
    const onlyInNext = targetKeys.filter((i) => !state.preCheckedPlayForm.includes(i))
    if (onlyInNext.length) {
      nextActivePlayFormKey = onlyInNext[0]
    } else if (state.activePlayFormKey && targetKeys.includes(state.activePlayFormKey)) {
      nextActivePlayFormKey = state.activePlayFormKey
    }

    setState({
      checkedPlayForm: targetKeys,
      playFormData: nextPlayFormData,
      playFormInValidateCount: nextPlayFormInValidateCount,
      activePlayFormKey: nextActivePlayFormKey
    })
  }

  // FIXME 临时处理，方便各玩法表单获取到其它表单数据
  // @ts-ignore
  window.playFormEngines = formEngineRefs.current

  /** 标签页和表单渲染 各个玩法配置的主体页面
   *
   * 功能：
   * - 根据 checkedPlayForm 动态生成标签页
   * - 判断表单类型，动态渲染 CodeEditor 或 FormEngine 组件
   * - 为有校验问题的表单添加提示标记
   * */
  const TabItems = state.checkedPlayForm.map((playFormType) => {
    const { label, value, schema } = PLAY_FORM_CONFIG[playFormType]

    const isSpecialInfo = playFormType === 'special_info'

    const children = isSpecialInfo ? (
      // <CodeEditor
      //   formKey={value}
      //   ref={(ref: any) => (formEngineRefs.current[playFormType] = ref)}
      //   handleUpdateInValidate={handleUpdateInValidate}
      //   initData={state.playFormData[value]}
      //   showViewer={isSpecialInfo}
      // />
      <div>CodeEditor</div>
    ) : (
      <FormEngine
        ref={(ref: any) => (formEngineRefs.current[playFormType] = ref)}
        handleUpdateInValidate={handleUpdateInValidate}
        initData={state.playFormData[value]}
        schema={schema!}
      />
    )

    return {
      label: (
        <div className="flex items-center">
          {label}
          {Boolean(state.playFormInValidateCount[playFormType]) && (
            <Badge count={state.playFormInValidateCount[playFormType]} size="small" className="ml-1" />
          )}
        </div>
      ),
      key: value,
      forceRender: true,
      children
    }
  })

  return (
    <div className="h-full relative">
      {state.loading ? (
        <Spin className="w-full pt-60" size="large" />
      ) : (
        /** 玩法管理 tabs 主体
         *
         * 使用 Tabs 渲染动态表单
         * 提供额外按钮打开表单管理 Modal
         */
        <div className="play-form-wrapper h-full overflow-auto relative" key={state.lastModifyTime}>
          <Tabs
            className="play-form-wrapper__tabs h-full"
            activeKey={state.activePlayFormKey}
            onChange={(activeKey) => setState({ activePlayFormKey: activeKey })}
            items={TabItems}
            tabBarExtraContent={<Button onClick={handleModalOpen}>玩法管理</Button>}
          />
          {!Boolean(state.checkedPlayForm.length) && (
            <div className="absolute top-2 pl-1 flex-1 text-gray-500">可点击「玩法管理」按钮新增玩法配置</div>
          )}
        </div>
      )}

      <ManagerModal ref={managerModelRef} onSave={handleModalOk}></ManagerModal>
    </div>
  )
}

export default PlayForm
