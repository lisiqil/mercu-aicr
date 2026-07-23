/* eslint-disable no-new-func */
import FormManager from './FormManager'

export default class VoidFieldManager {
  private prePath?: string
  private form: FormManager
  private visibleRelatedFuncList: Array<() => boolean> = []

  protected options: MercuryForm.UISchema.LayoutUnit & { form: FormManager }

  constructor(options: MercuryForm.UISchema.LayoutUnit & { form: FormManager }) {
    this.form = options.form
    this.prePath = options.prePath
    this.options = options

    if (options.related?.visible) {
      this.visibleRelatedFuncList = options.related?.visible?.map(({ target, expression }) => () => {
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
      })
    }
  }

  public computedRelated(): { visible: boolean } {
    const visible = this.visibleRelatedFuncList.reduce((pre, cur) => pre && cur(), true)
    return { visible }
  }

  private computedImpl(key: keyof Required<MercuryForm.UISchema.LayoutUnitBase>['computed_wip'], defaultValue: any) {
    if (!this.options.computed_wip?.[key]) return defaultValue
    return this.options.computed_wip?.[key]?.({ form: this.form, prePath: this.prePath })
  }

  public get exist() {
    return this.computedImpl('exist', true)
  }
}
