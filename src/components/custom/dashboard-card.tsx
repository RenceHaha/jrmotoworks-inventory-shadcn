import React from 'react'
import { Card } from '../ui/card'
function formatCurrency(value : string) {
  return `${parseFloat(value).toFixed(2)}`;
}

type componentProp = {
    icon: React.ReactNode;
    title: string;
    value: string;
    iconBg?: string;
}

const DashboardCard = ({icon, title, value} : componentProp) => {
  return (
    <Card className='px-6 py-5 flex gap-4 flex-row'>
      <div>
        <div className='p-2.5 rounded-full bg-gray-100'>
          {icon}
        </div>
      </div>
      <div className='flex flex-col'>
        <p className='text-xs font-medium '>{title}</p>
        <h2 className='text-lg font-bold mt-2'><span className='text-muted-foreground'>₱ </span>{formatCurrency(value)}</h2>
      </div>
    </Card>
  )
}

export default DashboardCard