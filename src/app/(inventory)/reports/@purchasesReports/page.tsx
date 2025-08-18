'use client'
import React, {useState, useEffect} from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { CustomButton } from '@/components/custom/custom-button'
import { FileSpreadsheet, Package2 } from 'lucide-react'
import { CustomCalendarInput } from '@/components/custom/custom-calendar-input'
import ReportCard from '@/components/custom/reports/report-card'
import { DollarSign } from 'lucide-react'
import { Product, columns } from './columns'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable } from './data-table'
import { formatted } from '@/lib/utils'

interface KPI {
  units_bought: number
  total_purchases: number
  products: number
}

const Page = () => {

    //KPI(CARDS) DATA
    const [KPIdata, setKPIdata] = useState<KPI | null> (null)
    useEffect(() => {
      async function getData(){
        const res = await fetch('/api/reports/purchases/kpi')
        const data = await res.json();
        setKPIdata(data)
      }
      getData()
    }, [])

    //TABLE DATA
    const [products, setProducts] = useState<Product[] | null>(null);
    const fetchData = async () => {
      const res = await fetch('/api/reports/purchases');
      const data = await res.json();
      setProducts(data);
    };

    useEffect(() => {
      fetchData();
    }, []);

    return (
      <>
        <div className="flex gap-4 items-center justify-between w-full max-w-screen">
          <PageTitle>Purchases Reports</PageTitle>
          <div className="flex flex-wrap gap-2">
            <CustomCalendarInput />
            <CustomButton className="text-xs" variant="outline">
              <FileSpreadsheet />
              Export
            </CustomButton>
          </div>
        </div>
        <div className="flex w-full gap-4 my-4">
          {KPIdata ? 
          <>
            <ReportCard
              title="Purchases"
              value={formatted(KPIdata?.total_purchases || 0)}
              icon={<DollarSign className="text-white" size={16}/>}
              type="success"
            />
            <ReportCard
              title="Unique Products"
              value={String(KPIdata?.products || 0)}
              icon={<Package2 className="text-white" size={16}/>}
              type="info"
            />
            <ReportCard
              title="Units Bought"
              value={String(KPIdata?.units_bought || 0)}
              icon={<Package2 className="text-white" size={16}/>}
              type="info"
            />
          </>
          : 
          <>
            <Skeleton className='min-h-[80px]'/>
            <Skeleton className='min-h-[80px]'/>
            <Skeleton className='min-h-[80px]'/>
          </>}
        </div>
        <div className="container w-full">
          {!products ? <Skeleton className='w-full min-h-[200px]' />
          :<DataTable columns={columns} data={products} refetch={fetchData}/>}
        </div>
      </>
  )
}

export default Page