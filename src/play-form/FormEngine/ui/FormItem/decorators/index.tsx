import { QuestionCircleTwoTone } from '@ant-design/icons'
import { Tooltip } from 'antd'
import classNames from 'classnames'

import { REQUIRED_CLASS } from '../../../const'

type Props = MercuryForm.UISchema.Controller & {
  className?: string
  required?: boolean
  feedbackState?: {
    level: MercuryForm.Field.Status
    message: string
  }
  children: React.ReactNode
}

const Decorators: React.FC<Props> = ({
  className,
  decorator = 'normal',
  defaultInteraction = 'normal',
  controller,
  required,
  label,
  path,
  desc,
  tip,
  children,
  feedbackState
}) => {
  const dataKey = desc || path.split('.').at(-1)
  const hideLabel = ['list', 'table', 'reward-list', 'chip-list'].includes(controller) || decorator !== 'normal'
  const hideFeedback = defaultInteraction !== 'normal'

  return (
    <>
      {!hideLabel && (
        <div>
          <div className={classNames(['relative', { [REQUIRED_CLASS]: required }])}>
            <span>{label}</span>
            {tip && (
              <Tooltip placement="right" title={tip} overlayInnerStyle={{ maxWidth: 280 }}>
                <QuestionCircleTwoTone className="ml-1" />
              </Tooltip>
            )}
          </div>
          <div>{dataKey}</div>
        </div>
      )}

      <div className={className}>{children}</div>

      {/* feedback */}
      {!hideFeedback && (
        <div
          className={classNames([
            'h-6',
            {
              'text-red-500': feedbackState?.level === 'error',
              'text-orange-500': feedbackState?.level === 'warning',
              // feedback message 需要遮挡住奖励选择器的名称
              relative: controller === 'reward-select' && feedbackState?.level === 'error',
              'bg-gray-50': controller === 'reward-select' && feedbackState?.level === 'error'
            }
          ])}
        >
          {feedbackState?.message}
        </div>
      )}
    </>
  )
}

export default Decorators
