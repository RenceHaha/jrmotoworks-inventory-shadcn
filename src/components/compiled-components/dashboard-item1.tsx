"use client"
import React, { useEffect } from 'react'
import { Banknote, HandCoins, ShoppingCartIcon } from 'lucide-react';
import DashboardCards from "@/components/custom/dashboard-card";
import { useState } from 'react';
import { Skeleton } from '../ui/skeleton';

interface DashboardData {
  total_sales : string
  total_income : string
  total_purchases : string
}

const DashBoardItem1 = () => {

  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    async function getData(){
      const res = await fetch('/api/dashboard/get-summary')
      const fetchedData = await res.json()
      setData(fetchedData)
    }

    getData()
  }, [])

  if(!data) return (
    <div className='flex gap-4 flex-wrap'>
      <Skeleton className='h-[100px] w-[200px] rounded-xl' />
      <Skeleton className='h-[100px] w-[200px] rounded-xl' />
      <Skeleton className='h-[100px] w-[200px] rounded-xl' />
    </div>
  )

  return (
    <div className='flex gap-4 flex-wrap'>
      <DashboardCards 
        icon={<HandCoins />} 
        title="Total Income"
        value={data?.total_income || '0'}
        iconBg="bg-green-50"/>
      <DashboardCards 
        icon={<Banknote />} 
        title="Total Sales"
        value={data?.total_sales || '0'}
        iconBg="bg-green-50"/>
      <DashboardCards 
        icon={<ShoppingCartIcon />} 
        title="Total Purchases"
        value={data?.total_purchases || '0'}
        iconBg="bg-green-50"/>
    </div>
  )
}

export default DashBoardItem1