'use client'
import React, { useState, useEffect } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { CustomButton } from '@/components/custom/custom-button'
import { FileSpreadsheet } from 'lucide-react'
import { CustomCalendarInput } from '@/components/custom/custom-calendar-input'
import ReportCard from '@/components/custom/reports/report-card'
import { DollarSign, Package } from 'lucide-react'
import { DataTable } from './data-table';
import { columns, Product } from './columns';
import { Skeleton } from '@/components/ui/skeleton'
import { formatted } from '@/lib/utils'

interface KPI {
  units_sold: number
  products: number
  total_sales: number
  total_income: number
}

const Page = () => {

  const [KPIdata, setKPIdata] = useState<KPI | null>(null)
  useEffect(() => {
    async function getData() {
      const res = await fetch('/api/reports/sales/kpi')
      const data = await res.json()
      setKPIdata(data)
    }
    getData()
  }, [])


  //table data
  const [products, setProducts] = useState<Product[] | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/reports/sales');
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <div className="flex gap-4 items-center justify-between w-full max-w-screen">
        <PageTitle>Sales Reports</PageTitle>
        <div className="flex flex-wrap gap-2">
          <CustomCalendarInput />
          <CustomButton className="text-xs" variant="outline">
            <FileSpreadsheet />
            Export
          </CustomButton>
        </div>
      </div>
      {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 my-4"> */}
      <div className="flex w-full gap-4 my-4">
        {KPIdata ?
          <>
            <ReportCard
              title="Income"
              value={formatted(KPIdata?.total_income || 0)}
              icon={<DollarSign className="text-white" size={16} />}
              type="success"
            />
            <ReportCard
              title="Sales"
              value={formatted(KPIdata?.total_sales || 0)}
              icon={<DollarSign className="text-white" size={16} />}
              type="warning"
            />
            <ReportCard
              title="Products"
              value={String(KPIdata?.products || 0)}
              icon={<Package className="text-white" size={16} />}
              type="info"
            />
            <ReportCard
              title="Units Sold"
              value={String(KPIdata?.units_sold || 0)}
              icon={<Package className="text-white" size={16} />}
              type="info"
            />
          </>
          :
          <>
            <Skeleton className='min-h-[80px]' />
            <Skeleton className='min-h-[80px]' />
            <Skeleton className='min-h-[80px]' />
            <Skeleton className='min-h-[80px]' />
          </>}
      </div>
      <div className="container w-full">
        {!products ? <Skeleton className='w-full min-h-[200px]' />
          : <DataTable columns={columns} data={products} refetch={fetchData} />}
      </div>
    </>
  )
}

export default Page