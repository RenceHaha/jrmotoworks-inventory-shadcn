import React from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import {CustomButton }from '@/components/custom/custom-button'
import { CirclePlus, History } from 'lucide-react'
import { columns, Supplier } from "./columns"
import { DataTable } from './data-table'

async function getData(): Promise<Supplier[]> {
  // Fetch data from your API here.
  return [
    {
        id: 1,
        supplier: 'Boystoys',
        products: 5,
        location: 'Caloocan',
        email: 'boystoys@gmail.com',
        contact: '(+63) 923 4567 891',
        lastTransaction: '2025 May 15 03:24pm'
    },
    {
        id: 2,
        supplier: 'Boystoys',
        products: 5,
        location: 'Caloocan',
        email: 'boystoys@gmail.com',
        contact: '(+63) 923 4567 891',
        lastTransaction: '2025 May 15 03:24pm'
    },
  ]
}


const WarehousePage = async () => {
    const data = await getData()

    return (
        <>
            <div className='flex gap-4 items-center justify-between w-full max-w-screen'>
                <PageTitle>Suppliers</PageTitle>
                <div className='flex flex-wrap gap-2'>
                    <CustomButton variant='outline' className='text-xs' href='/supplier/#'>
                        <History />
                    </CustomButton>
                    <CustomButton className='text-xs' href='/supplier/#'>
                        <CirclePlus />
                        New Supplier
                    </CustomButton>
                </div>
            </div>
            <div className="container w-full">
                <DataTable columns={columns} data={data} />
            </div>
        </>
    )
}

export default WarehousePage