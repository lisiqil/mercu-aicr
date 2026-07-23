import { useContext } from 'react'

import { InstanceContext } from '@/play-form/FormEngine/core/FormManager'

import ControllerRenderer from './controllers'
import DecoratorRenderer from './decorators'

const FormItem: React.FC<MercuryForm.UISchema.Controller & { className?: string; basis?: number }> = (props) => {
  const form = useContext(InstanceContext)
  const field = form.registryField(props)
  const feedbackState = { message: field.errors[0]?.message || field.warnings[0]?.message || '', level: field.status }
  const { visible } = field.computedRelated()
  const hidden = field.computedImpl('hidden')

  if (field.visible === 'hidden' || !visible || hidden) {
    if (props.defaultInteraction === 'readOnly') return <div>/</div>
    return null
  }

  return (
    <DecoratorRenderer {...props} required={field.required} feedbackState={feedbackState}>
      <ControllerRenderer {...props} field={field}></ControllerRenderer>
    </DecoratorRenderer>
  )
}

export default FormItem
