interface Props {
  type?: 'data-format'
  propKeys: string[]
  extraMessage?: string
}

const TYPE_TEXT: Record<Required<Props>['type'], string> = {
  'data-format': '数据格式错误'
}

const Warning: React.FC<Props> = (props) => {
  return (
    <span className="text-orange-500">
      {`${TYPE_TEXT[props.type || 'data-format']} - ${props.propKeys.join(',')} 缺失` + (props.extraMessage ? ` - ${props.extraMessage}` : '')}
    </span>
  )
}

export default Warning
