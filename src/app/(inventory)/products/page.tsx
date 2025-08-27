'use client'
import React, {useEffect, useState} from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { CustomButton } from '@/components/custom/custom-button'
import { FilePlus2, FileSpreadsheet, CirclePlus} from 'lucide-react'
import { usePathname } from 'next/navigation'
import Loader from '../loading'
import { Product, columns } from './columns'
import { DataTable } from './data-table'

const WarehousePage = () => {

  const [products, setProducts] = useState<Product[] | null>(null);
  const pathname = usePathname();
  
  const fetchData = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };
  
  useEffect(() => {
    fetchData();
  }, [pathname]);

  
  if (!products) return <Loader />;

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
            <DataTable columns={columns} data={products} refetch={fetchData} />
          </div>
      </>
  )
}

export default WarehousePage
