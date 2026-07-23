/* eslint-disable no-new-func */
import { get } from 'lodash'
import FormManager from './FormManager'
import Logger from '../utils/logger'
import { useRewardStore } from '@/store/reward'
import { getUUid } from '@/utils'

export default class FieldManager<V = unknown> {
  protected form: FormManager

  public status: MercuryForm.Field.Status = 'initial'
  public errors: MercuryForm.Field.Feedback[] = []
  public warnings: MercuryForm.Field.Feedback[] = []

  protected validators: MercuryForm.Field.Validator<V>[] = []
  protected disabledRelatedFuncList: Array<() => boolean> = []
  protected visibleRelatedFuncList: Array<() => boolean> = []
  // 标识 controller 是否渲染
  protected connected: boolean = false

  protected hooks: MercuryForm.Field.Hooks = {
    onMount: [],
    onChange: [],
    onValidate: []
  }
  protected options: MercuryForm.UISchema.Controller

  public arrayItemIdBind?: string
  public prePath?: string
  public path: string
  public visible: MercuryForm.Field.Visible = 'normal'
  public required: boolean = false
  // FIXME 如果字段被多次使用，那么 interaction 再扩展为字段记录前，不应当被联动
  public interaction: MercuryForm.Field.Interaction

  constructor(options: MercuryForm.UISchema.Controller & { value: V; form: FormManager }) {
    this.path = options.path
    this.prePath = options.prePath
    this.interaction = options.defaultInteraction || 'normal'
    this.form = options.form
    this.arrayItemIdBind = 'arrayItemIdBind' in options ? options.arrayItemIdBind : undefined
    this.options = options
  }

  // field 自己不维护 value，data 统一由 form 维护
  get value(): V {
    return this.form.getValueByPath(this.path)
  }

  protected updateFeedback(payload: { status: MercuryForm.Field.Status; feedback?: MercuryForm.Field.Feedback }) {
    switch (payload.status) {
      case 'warning':
        if (this.status !== 'error') this.status = 'warning'
        payload.feedback && this.warnings.push(payload.feedback)
        break
      case 'error':
        this.status = 'error'
        payload.feedback && this.errors.push(payload.feedback)
        break
      default:
        break
    }
  }

  public registryValidator(rules: MercuryForm.Field.Rule[] = [], customValidator?: FieldManager<V>['validators'][number]) {
    this.required = false
    this.validators = customValidator ? [customValidator] : []
    rules.forEach((rule) => {
      switch (rule.preset) {
        case 'required':
          this.required = true
          this.validators.push(async (value) => {
            if (value === undefined || value === null || value === '') {
              return { status: 'error', feedback: { message: rule.message || '请输入' } }
            }
            return { status: 'success', feedback: { message: '' } }
          })
          break
        case 'compare':
          this.validators.push(async (value, options) => {
            let targetValue
            let targetPath

            if (typeof rule.target === 'number') {
              targetValue = rule.target
            } else {
              targetPath = rule.target
              if (rule.target.startsWith('$.current')) {
                targetPath = this.path.split('.').slice(0, -1).concat(rule.target.replace('$.current.', '')).join('.')
              }
              targetValue = this.form.getField(targetPath)?.value
            }

            let status: MercuryForm.Field.Status = 'success'
            if (typeof targetValue === 'number' && typeof value === 'number') {
              switch (rule.compare) {
                case 'gte':
                  if (!(value >= targetValue)) status = rule.level || 'error'
                  break
                case 'lte':
                  if (!(value <= targetValue)) status = rule.level || 'error'
                  break
              }
              if (!(status === 'error') && !options.skipCompareValidate && targetPath) this.form.validate(targetPath, { skipCompareValidate: true })
            }
            const message = ['warning', 'error'].includes(status) ? rule.message || '' : ''
            return { status, feedback: { message } }
          })
          break
        case 'arrayUniqKey':
          this.validators.push(async (value) => {
            if (Array.isArray(value) && value.length !== new Set(value.map((i) => i[rule.prop])).size) {
              return { status: 'error', feedback: { message: rule.message || '' } }
            }
            return { status: 'success', feedback: { message: '' } }
          })
          break
        case 'arrayIntegrity':
          this.validators.push(async (value) => {
            // 等数组行字段先校验
            await new Promise((resolve) => setTimeout(resolve))
            if (Array.isArray(value) && this.form.getFelidsByStatus('error', { prePath: this.path }).length > 0) {
              return { status: 'warning', feedback: { message: rule.message || '' } }
            }
            return { status: 'success', feedback: { message: '' } }
          })
          break
        case 'arrayWeight':
          this.validators.push(async (value) => {
            if (Array.isArray(value)) {
              const weightSum = value.reduce((sum, item) => sum + get(item, rule.prop, 0), 0)
              if (weightSum !== 100 * 1000) {
                return { status: 'error', feedback: { message: rule.message || '概率之和必须为 100%' } }
              }
            }
            return { status: 'success', feedback: { message: '' } }
          })
          break
        case 'arrayItemUniq':
          this.validators.push(async (value) => {
            if (this.prePath) {
              let currentIndex = Number(/\[(\d+)\]$/.exec(this.prePath)?.[1])
              while (--currentIndex >= 0) {
                const targetPath = `${this.prePath.replace(/\[\d+\]$/, '')}[${currentIndex}]${this.path.replace(this.prePath, '')}`
                const targetVal = this.form.getField(targetPath)?.value
                if (targetVal === value) {
                  return { status: 'error', feedback: { message: rule.message || '不可重复' } }
                }
              }
            }
            return { status: 'success', feedback: { message: '' } }
          })
          break

        case 'custom':
          this.validators.push(async () => rule.validator({ form: this.form, field: this }))
          break
        default:
          break
      }
    })
  }

  public registryHooks<K extends keyof MercuryForm.Field.Hooks>(key: K, hook: MercuryForm.Field.Hooks[K][number]) {
    const index = this.hooks[key].findIndex((i) => i.uuid === hook.uuid)
    if (index === -1) {
      // @ts-ignore
      this.hooks[key].push(hook)
    } else {
      this.hooks[key][index] = hook
    }
  }
  public registryEffects(effects: MercuryForm.UISchema.Controller['effects']) {
    effects?.forEach(({ event, actions, uuid = getUUid() }) => {
      actions.forEach((action, index) => {
        const hook = (...args: any[]) => {
          let targetPath = action.target
          if (action.target.startsWith('$.current')) {
            targetPath = this.path.split('.').slice(0, -1).concat(action.target.replace('$.current.', '')).join('.')
          }
          // FIXME: 多了之后再梳理一次
          try {
            const [, trigger] = args
            let val
            if (action.preset === 'setGiftIdByGiftCard') {
              // @ts-ignore
              val = useRewardStore.getState().rewardMetaMap['prop']?.[this.value]?.extra?.gift_id
            } else {
              val = new Function('$', `return ${action.expression || ''}`)({ controller: this })
            }
            switch (action.type) {
              case 'custom':
                action.callback({ form: this.form, field: this })
                break
              case 'setValue':
              default:
                // 避免副作用死循环
                if (trigger !== 'effects') {
                  this.form.getField(targetPath)?.setValue(val, { revalidateWhenPreviousNotSuccess: true, trigger: 'effects' })
                }
                break
            }
          } catch (err) {
            Logger.error(String(err))
          }
        }
        this.registryHooks(event, { func: hook, uuid: `${event}_${uuid}_${index}` })
      })
    })
  }

  public registryRelated(related: MercuryForm.UISchema.Controller['related']) {
    this.disabledRelatedFuncList =
      related?.disabled?.map(({ target, expression }) => () => {
        let targetPath = target
        if (target.startsWith('$.current') && this.prePath) {
          targetPath = this.path.split('.').slice(0, -1).concat(target.replace('$.current.', '')).join('.')
        }
        const field = this.form.getField(targetPath)
        try {
          const ret: boolean = new Function('$', `return ${expression}`)({ controller: field })
          return ret
        } catch {
          return false
        }
      }) || []

    this.visibleRelatedFuncList =
      related?.visible?.map(({ target, expression }) => () => {
        let targetPath = target
        if (target.startsWith('$.current')) {
          targetPath = this.prePath ? target.replace('$.current', this.prePath) : target.replace('$.current.', '')
        }
        const field = this.form.getField(targetPath)
        try {
          const ret: boolean = new Function('$', `return ${expression}`)({ controller: field })
          return ret
        } catch {
          return true
        }
      }) || []
  }

  public async setValue(value: V, options?: { silent?: boolean; revalidateWhenPreviousNotSuccess?: boolean; trigger?: 'effects' }) {
    this.form.setValue(this.path, value)
    if (!options?.silent && (!options?.revalidateWhenPreviousNotSuccess || !['initial', 'success'].includes(this.status))) {
      this.form.validate(this.path)
    }
    this.hooks.onChange.forEach(({ func }) => func(this.value, options?.trigger))
    this.form.depsMap.get(this.path)?.forEach((path) => this.form.validate(path))
  }

  public async setInteraction(interaction: MercuryForm.Field.Interaction) {
    this.interaction = interaction
  }
  public async setVisible(visible: MercuryForm.Field.Visible) {
    this.visible = visible
  }

  // 表单字段校验逻辑实现，仅由 FormManager 调用，其他情况调用 Form 的 validate 方法
  public async validateImpl(formHook: () => void, options: Parameters<MercuryForm.Field.Validator>[1]): Promise<Boolean> {
    this.resetStatus()
    if (this.connected && this.visible !== 'hidden') {
      await Promise.all(this.validators.map((validator) => validator(this.value, options))).then((res) => res.forEach(this.updateFeedback.bind(this)))
    }
    this.hooks.onValidate.forEach(({ func }) => func?.(this.status, [this.errors, this.warnings]))
    formHook()

    return this.status === 'success'
  }
  protected resetStatus() {
    this.errors = []
    this.warnings = []
    this.status = 'success'
  }

  public setStatus(status: MercuryForm.Field.Status, feedback: MercuryForm.Field.Feedback) {
    this.updateFeedback({ status, feedback })
  }

  public computedRelated(): { disabled: boolean; visible: boolean } {
    const visible = this.visibleRelatedFuncList.reduce((pre, cur) => pre && cur(), true)
    const disabled = this.disabledRelatedFuncList.reduce((pre, cur) => pre || cur(), false)
    return { disabled, visible }
  }
  public connect() {
    this.connected = true
    // 恢复链接后要重新展示错误
    if (this.status !== 'initial') this.form.validate(this.path)
  }
  public unConnect() {
    this.connected = false
    // 失去链接时要清空错误展示
    if (['error', 'warning'].includes(this.status)) this.form.validate(this.path)
  }

  public computedImpl(key: keyof Required<MercuryForm.UISchema.ControllerBase>['computed_wip']) {
    return this.options.computed_wip?.[key]?.({ form: this.form, prePath: this.prePath })
  }
}
