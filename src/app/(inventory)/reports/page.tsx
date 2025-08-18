'use client'
import React from 'react'
import { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { CustomButton } from '@/components/custom/custom-button'
import { FileSpreadsheet, Vault } from 'lucide-react'
import { CustomCalendarInput } from '@/components/custom/custom-calendar-input'
import { Card } from '@/components/ui/card'
import CustomProgress from '@/components/custom/custom-progress'
import CustomProgressLabels from '@/components/custom/custom-progress-labels'
import { Skeleton } from '@/components/ui/skeleton'
import { Product, columns } from './columns'
import { DataTable } from './data-table'

interface InventoryData {
  out_of_stock: number;
  low_stock: number;
  in_stock: number;
  total_products: number;
  inventoryValue: number;
}

const ReportsPage = () => {

  const [item1Data, setItem1Data] = useState<InventoryData | null>(null)

  useEffect(() => {
    async function getData(){
      const res = await fetch('/api/dashboard');
      const data = await res.json();
      setItem1Data(data)
    }
    getData()
  }, [])

  const [products, setProducts] = useState<Product[] | null>(null);
  
  const fetchData = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };
  
  useEffect(() => {
    fetchData();
  }, []);

  return (
      <div className='flex flex-col space-y-3'>
        <div className="flex gap-4 items-center justify-between w-full max-w-screen">
          <PageTitle>Stock Overview</PageTitle>
          <div className="flex flex-wrap gap-2">
            <CustomCalendarInput />
            <CustomButton className="text-xs" variant="outline">
              <FileSpreadsheet />
              Export
            </CustomButton>
          </div>
        </div>
        {!item1Data ? 
        <Skeleton className='w-full min-h-[110px]'/> :
        <Card className="px-5 py-2 flex flex-row items-center flex-wrap">
          <div className="border-r pr-5 w-fit">
            <div className="flex gap-1.5 text-xs font-medium mt-2 items-center">
              <Vault width={16} height={16} />
              <p>Total Inventory Value</p>
            </div>
            <h1 className="font-bold text-3xl mt-1"><span className="text-slate-400">₱</span>{item1Data?.inventoryValue || 0}</h1>
          </div>
          <div className="my-2 flex-1">
            <div className='flex items-center gap-2'>
                <span className='text-xl font-medium'>{item1Data?.total_products || 0}</span>
                <p className='text-sm items-center font-light text-gray-700'>Products</p>
            </div>
            <div className='w-full h-2 rounded-xl flex gap-1 mt-3'>
              <CustomProgress nop={item1Data?.total_products || 0} value={item1Data?.in_stock || 0} label="In Stock" className="bg-green-400"/>
              <CustomProgress nop={item1Data?.total_products || 0} value={item1Data?.low_stock || 0} label="Low Stock" className="bg-yellow-400"/>
              <CustomProgress nop={item1Data?.total_products || 0} value={item1Data?.out_of_stock || 0} label="Out of Stock" className="bg-red-500"/>
            </div>
            <div className='flex gap-5 mt-2 text-xs flex-wrap'>
              <CustomProgressLabels label="In Stock" value={item1Data?.in_stock || 0} className="bg-green-400"/>
              <CustomProgressLabels label="Low Stock" value={item1Data?.low_stock || 0} className="bg-yellow-400"/>
              <CustomProgressLabels label="Out of Stock" value={item1Data?.out_of_stock || 0} className="bg-red-500"/>
            </div>
          </div>
        </Card>}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 my-4">
          <ReportCard
            title="Income"
            value="$45,231.89"
            icon={<DollarSign className="text-white" size={16}/>}
            type="success"
          />
          <ReportCard
            title="Sales"
            value="$12,234"
            icon={<ShoppingCart className="text-white" size={16}/>}
            type="warning"
          />
          <ReportCard
            title="Product Sold"
            value="573"
            icon={<Package className="text-white" size={16}/>}
            type="info"
          />
          <ReportCard
            title="Purchases"
            value="$350"
            icon={<Store className="text-white" size={16}/>}
            type="info"
          />
        </div> */}
        <div className="container w-full">
          {!products ? <Skeleton className='w-full min-h-[200px]' />
          :<DataTable columns={columns} data={products} refetch={fetchData}/>}
        </div>
      </div>
  )
}

export default ReportsPage
