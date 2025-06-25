import React from "react"
import { Vault} from "lucide-react"
import { Card } from "@/components/ui/card"
import CustomProgress from "@/components/custom/custom-progress";
import CustomProgressLabels from "@/components/custom/custom-progress-labels";
import { CustomCalendarInput } from "@/components/custom/custom-calendar-input";
import DashBoardItem1 from "@/components/compiled-components/dashboard-item1";
import PageTitle from "@/components/compiled-components/page-title";

export default async function DashboardPage() {

  const value = 400000;
  const nop = 2304; //number of product
  const instock = 1589;
  const lowstock = 564;
  const outofstock = 151;

  return (
    <>
      <PageTitle>Overview</PageTitle>
      <Card className="px-5 py-2 flex flex-row items-center flex-wrap">
        <div className="border-r pr-5 w-fit">
          <div className="flex gap-1.5 text-xs font-medium mt-2 items-center">
            <Vault width={16} height={16} />
            <p>Total Asset Value</p>
          </div>
          <h1 className="font-bold text-3xl mt-1"><span className="text-slate-400">$</span>{value}</h1>
        </div>
        <div className="my-2 w-[70%]">
          <div className='flex items-center gap-2'>
              <span className='text-xl font-medium'>{nop}</span>
              <p className='text-sm items-center font-light text-gray-700'>Products</p>
          </div>
          <div className='w-full h-2 rounded-xl flex gap-1 mt-3'>
            <CustomProgress nop={nop} value={instock} label="In Stock" className="bg-green-400"/>
            <CustomProgress nop={nop} value={lowstock} label="Low Stock" className="bg-yellow-400"/>
            <CustomProgress nop={nop} value={outofstock} label="Out of Stock" className="bg-red-500"/>
          </div>
          <div className='flex gap-5 mt-2 text-xs flex-wrap'>
            <CustomProgressLabels value={instock} className="bg-green-400"/>
            <CustomProgressLabels value={lowstock} className="bg-yellow-400"/>
            <CustomProgressLabels value={outofstock} className="bg-red-500"/>     
          </div>
        </div>
      </Card>
      
      <CustomCalendarInput />
      <DashBoardItem1 />
      {/* <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <div className="bg-muted/50 aspect-video rounded-xl" />
        <div className="bg-muted/50 aspect-video rounded-xl" />
        <div className="bg-muted/50 aspect-video rounded-xl" />
      </div>
      <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" /> */}
    </>
  )
}
