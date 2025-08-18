"use client"
import React, { useEffect } from 'react'
import { Banknote, HandCoins, ShoppingCartIcon } from 'lucide-react';
import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import DashboardCard from '@/components/custom/dashboard-card';
import { formatted } from '@/lib/utils';

interface DashboardData {
  total_sales : number
  total_income : number
  total_purchases : number
}

const DashboardCards = () => {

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
    <div className='flex gap-4 flex-wrap w-full'>
      <Skeleton className='h-[80px] flex flex-grow-1 rounded-xl'></Skeleton>
      <Skeleton className='h-[80px] flex flex-grow-1 rounded-xl' />
      <Skeleton className='h-[80px] flex flex-grow-1 rounded-xl' />
    </div>
  )

  return (
    <div className='flex w-full gap-4 flex-wrap'>
      <DashboardCard
        type="success"
        icon={<HandCoins size={16} className='text-white'/>} 
        title="Total Income"
        value={formatted(data?.total_income || 0)}/>
      <DashboardCard
        type="warning"
        icon={<Banknote size={16} className='text-white' />} 
        title="Total Sales"
        value={formatted(data?.total_sales || 0)}/>
      <DashboardCard
        type="info"
        icon={<ShoppingCartIcon size={16} className='text-white' />} 
        title="Total Purchases"
        value={formatted(data?.total_purchases || 0)}/>
    </div>
  )
}

export default DashboardCards