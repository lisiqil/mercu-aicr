import React from 'react'

import Group from './Group'

const Layout: React.FC<MercuryForm.UISchema.Section> = ({ prePath, layout }) => {
  layout?.forEach((i, index) => {
    if (!i.key) i.key = `layout-${index}`
  })

  const renderLayoutUnit: any = ({ key, type, ...rest }: any, index: number) => {
    const props = { ...rest }

    switch (type) {
      case 'group':
        return <Group prePath={prePath} {...props} key={key} />
      default:
        return <div key={key}>-</div>
    }
  }

  return <>{layout?.map(renderLayoutUnit)}</>
}

export default Layout
