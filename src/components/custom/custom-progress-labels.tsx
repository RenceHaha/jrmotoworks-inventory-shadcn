import React from 'react'

type componentProps = {
    value?: number;
    className?: string;
    label?: string;
}

const CustomProgressLabels = ({value, className, label} : componentProps) => {
  return (
    <div className='flex gap-1 items-center'>
        <div className={`h-2 rounded-xl w-2 ${className}`}/>            
        <p className='text-gray-500'>{label ?? 'Label'}: <span className='text-black font-medium'>{value}</span></p>
    </div>
  )
}

export default CustomProgressLabels