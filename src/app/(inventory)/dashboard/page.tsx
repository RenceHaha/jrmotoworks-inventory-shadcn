'use client'
import React, { useEffect, useState } from "react"
import { Vault } from "lucide-react"
import { Card } from "@/components/ui/card"
import CustomProgress from "@/components/custom/custom-progress";
import CustomProgressLabels from "@/components/custom/custom-progress-labels";
// import { CustomCalendarInput } from "@/components/custom/custom-calendar-input";
import { Skeleton } from "@/components/ui/skeleton";

type InventoryData = {
  out_of_stock: number;
  low_stock: number;
  in_stock: number;
  total_products: number;
  inventoryValue: number;
  lowStockThreshold?: number;
}

export default function DashboardPage() {

  const [data, setData] = useState<InventoryData | null>(null)
  const [isLoading, setLoading] = useState(true)

  useEffect(() => {
    async function getData() {
      // Get low stock threshold from settings
      let lowStockThreshold = 10; // default
      try {
        const savedSettings = localStorage.getItem("appSettings");
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          lowStockThreshold = settings.lowStockThreshold || 10;
        }
      } catch {
        // Use default
      }

      const res = await fetch(`/api/dashboard?threshold=${lowStockThreshold}`)
      const data = await res.json()
      setData(data)
      setLoading(false)
    }
    getData()
  }, [])


  return (
    <div className="flex flex-col space-y-6">
      {isLoading ?
        <Skeleton className='w-full min-h-[110px]' /> :
        <Card className="px-5 py-2 flex flex-row items-center flex-wrap">
          <div className="border-r pr-5 w-fit">
            <div className="flex gap-1.5 text-xs font-medium mt-2 items-center">
              <Vault width={16} height={16} />
              <p>Total Inventory Value</p>
            </div>
            <h1 className="font-bold text-3xl mt-1"><span className="text-slate-400">₱</span>{data?.inventoryValue || 0}</h1>
          </div>
          <div className="my-2 flex-1">
            <div className='flex items-center gap-2'>
              <span className='text-xl font-medium'>{data?.total_products || 0}</span>
              <p className='text-sm items-center font-light text-gray-700'>Products</p>
            </div>
            <div className='w-full h-2 rounded-xl flex gap-1 mt-3'>
              <CustomProgress nop={data?.total_products || 0} value={data?.in_stock || 0} label="In Stock" className="bg-green-400" />
              <CustomProgress nop={data?.total_products || 0} value={data?.low_stock || 0} label="Low Stock" className="bg-yellow-400" />
              <CustomProgress nop={data?.total_products || 0} value={data?.out_of_stock || 0} label="Out of Stock" className="bg-red-500" />
            </div>
            <div className='flex gap-5 mt-2 text-xs flex-wrap'>
              <CustomProgressLabels label="In Stock" value={data?.in_stock || 0} className="bg-green-400" />
              <CustomProgressLabels label="Low Stock" value={data?.low_stock || 0} className="bg-yellow-400" />
              <CustomProgressLabels label="Out of Stock" value={data?.out_of_stock || 0} className="bg-red-500" />
            </div>
          </div>
        </Card>}

      {/* <CustomCalendarInput /> */}
    </div>
  )
}
