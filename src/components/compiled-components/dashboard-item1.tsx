import React from 'react'
import { Banknote } from 'lucide-react';
import DashboardCards from "@/components/custom/dashboard-cards";

const DashBoardItem1 = () => {
  return (
    <div className='flex gap-4 flex-wrap'>
      <DashboardCards 
        icon={<Banknote />} 
        title="Total Sales"
        value={9234}
        graphColor="#16a34a"
        iconBg="bg-green-50"
        insight="Impressive 13% Sales to last Month"/>
      <DashboardCards 
        icon={<Banknote />} 
        title="Total Revenue"
        value={9234}
        graphColor="#16a34a"
        iconBg="bg-green-50"
        insight="Impressive 13% Sales to last Month"/>
      <DashboardCards 
        icon={<Banknote />} 
        title="Total Revenue"
        value={9234}
        graphColor="#16a34a"
        iconBg="bg-green-50"
        insight="Impressive 13% Sales to last Month"/>
    </div>
  )
}

export default DashBoardItem1