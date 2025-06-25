'use client';
import React from 'react'
import { CircleX } from 'lucide-react'

type Props = {
  children?: React.ReactNode
  onClick?: () => void
}

const OtherTermsItem = ({ children, onClick }: Props) => {
  return (
    <div className="w-fit h-fit px-2 py-1 border rounded-md flex items-center gap-2">
      {children}
      <CircleX width={16} className="cursor-pointer" onClick={onClick} />
    </div>
  )
}

export default OtherTermsItem
