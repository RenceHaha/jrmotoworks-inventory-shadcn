import React from 'react'

const PageTitle = ({children} : {children?: React.ReactNode}) => {
  return (
    <h1 className="font-medium text-xl">{children}</h1>
  )
}

export default PageTitle