import React from 'react'

type componentProps = {
    value?: number;
    className?: string;
}

const CustomProgressLabels = ({value, className} : componentProps) => {
  return (
    <div className='flex gap-1 items-center'>
        <div className={`h-2 rounded-xl w-2 ${className}`}/>            
        <p className='text-gray-500'>In stock: <span className='text-black font-medium'>{value}</span></p>
    </div>
  )
}

export default CustomProgressLabels