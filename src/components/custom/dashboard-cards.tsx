import React from 'react'
import { Card } from '../ui/card'
import { ChartAreaLinear } from './linear-chart'

type componentProp = {
    icon: React.ReactNode;
    title: string;
    value: number;
    iconTint?: string;
    iconBg?: string;
    graphColor?: string;
    insight?: string;
}

const DashboardCards = ({icon, title, value, iconTint, iconBg, graphColor, insight} : componentProp) => {
  return (
    <Card className='p-4 w-fit h-fit flex flex-col gap-0'>
        <div className={`p-2 w-fit h-fit rounded-md ${iconTint? `${iconTint}` : ''} ${iconBg? `${iconBg}` : 'border'}`}>
            {icon}
        </div>
        <div className='flex'>
            <div className='mt-4'>
                <p className='font-light text-xs'>{title}</p>
                <h1 className='font-bold mt-1 whitespace-nowrap'>${value}</h1>
            </div>
            <div>   
                <ChartAreaLinear className='w-30 p-0' graphColor={graphColor ?? 'black'}/>
            </div>
        </div>
        <div className={`${insight ? '' : 'hidden'}`}>
            <p className='font-light text-gray-500 text-xs mt-1'>{insight}</p>
        </div>
    </Card>
  )
}

export default DashboardCards