import React from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import {CustomButton }from '@/components/custom/custom-button'
import { CirclePlus, History } from 'lucide-react'
import TableWrapper from './table-wrapper'
// import { columns, Supplier } from "./columns"
// import { DataTable } from './data-table'
// import { createConnection } from '@/lib/db'

// async function getData() {
//     try{
//         const connection = await createConnection();
//         const [rows] = await connection.query(`
//             SELECT 
//                 s.supplier_id AS id, 
//                 s.name AS supplier, 
//                 IFNULL(s.location, 'N/A') AS location, 
//                 IFNULL(s.email, 'N/A') AS email, 
//                 IFNULL(s.contact, 'N/A') AS contact, 
//                 IFNULL(DATE_FORMAT(MAX(b.log_date), '%Y %M %D %h:%i %p'), 'No record') AS lastTransaction, 
//                 COUNT(DISTINCT(b.product_id)) AS products
//             FROM supplier s
//             LEFT JOIN batches b ON s.supplier_id = b.supplier_id
//             GROUP BY s.supplier_id
//             `);
//         return rows;
//     }catch(error){
//         console.error("Error fetching suppliers:", error);
//         return []
//     }
// }

const SupplierPage = () => {
    // const data = await getData() as Supplier[]

    return (
        <>
            <div className='flex gap-4 items-center justify-between w-full max-w-screen'>
                <PageTitle>Suppliers</PageTitle>
                <div className='flex flex-wrap gap-2'>
                    <CustomButton variant='outline' className='text-xs' href='/supplier/#'>
                        <History />
                    </CustomButton>
                    <CustomButton className='text-xs' href='/supplier/new-supplier'>
                        <CirclePlus />
                        New Supplier
                    </CustomButton>
                </div>
            </div>
            <div className="container w-full">
                {/* <DataTable columns={columns} data={data} /> */}
                <TableWrapper />
            </div>
        </>
    )
}

export default SupplierPage