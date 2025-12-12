'use client'
import React, { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import Loader from '../loading'
import { POSProduct, columns } from './columns'
import { DataTable } from './data-table'

const POSPage = () => {
    const [products, setProducts] = useState<POSProduct[] | null>(null)

    const fetchData = async () => {
        const res = await fetch('/api/pos')
        const data = await res.json()
        setProducts(data)
    }

    useEffect(() => {
        fetchData()
    }, [])

    if (!products) return <Loader />

    return (
        <>
            <div className="flex gap-4 items-center justify-between w-full max-w-screen">
                <PageTitle>Point of Sale</PageTitle>
            </div>
            <div className="container w-full">
                <DataTable columns={columns} data={products} refetch={fetchData} />
            </div>
        </>
    )
}

export default POSPage
