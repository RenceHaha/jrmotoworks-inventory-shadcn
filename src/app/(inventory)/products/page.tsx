'use client'
import React from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { CustomButton } from '@/components/custom/custom-button'
import { FilePlus2, FileSpreadsheet, CirclePlus} from 'lucide-react'
import TableWrapper from './table-wrapper'


const WarehousePage = () => {
  return (
      <>
        <div className="flex gap-4 items-center justify-between w-full max-w-screen">
          <PageTitle>Products</PageTitle>
          <div className="flex flex-wrap gap-2">
            <CustomButton className="text-xs" variant="outline">
              <FilePlus2 />
              Import
            </CustomButton>
            <CustomButton className="text-xs" variant="outline">
              <FileSpreadsheet />
              Export
            </CustomButton>
            <CustomButton className="text-xs" href="/products/new-product">
              <CirclePlus />
              New Product
            </CustomButton>
          </div>
        </div>
        <div className="container w-full">
          {/* <DataTable columns={columns} data={products} /> */}
          <TableWrapper />
        </div>
      </>
  )
}

export default WarehousePage
