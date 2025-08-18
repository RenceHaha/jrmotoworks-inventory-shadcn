import React from 'react'
import { Card } from '@/components/ui/card'
import { Hexagon } from 'lucide-react'


const ReportCard = ({title, icon, value, type} : {
        title?: string,
        value?: string,
        icon?: React.ReactNode,
        type?: 'success' | 'warning' | 'danger' | 'info'
    }) => {

    const colorClass =
    type === 'success' ? 'bg-green-500' :
    type === 'warning' ? 'bg-yellow-500' :
    type === 'danger' ? 'bg-red-500' :
    type === 'info' ? 'bg-blue-500' :
    'bg-white border';

    return (
        <Card className={`px-5 py-4 flex gap-4 flex-row flex-1 bg-slate-800`}>
            <div className='flex grow-0 items-center'>
                <div>
                    <div className={`p-2 rounded-lg ${colorClass}`}>
                        {icon ?? <Hexagon size={16} className='text-white'/>}
                    </div>
                </div>
            </div>
            <div className='flex flex-col text-white align-center justify-center'>
                <h2 className='text-md font-bold'>{value ?? '0'}</h2>
                <p className='text-xs font-light'>{title ?? 'Title'}</p>
            </div>
        </Card>
    )
}

export default ReportCard