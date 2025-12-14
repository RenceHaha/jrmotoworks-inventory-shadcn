'use client';
import React from 'react'
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DataTable } from './data-table';
import { columns, Product } from './columns';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { OctagonAlertIcon } from 'lucide-react';

const LowStock = () => {
  const [products, setProducts] = useState<Product[] | null>(null);
  const pathname = usePathname();

  const fetchData = async () => {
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

    const res = await fetch(`/api/products/low-stock?threshold=${lowStockThreshold}`);
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchData();
  }, [pathname]);

  if (!products) return (<Skeleton className='w-full h-[250px]' />);

  return (
    <Card className='w-full h-full container p-3 gap-0'>
      <div className='flex items-center my-3 mx-3'>
        <OctagonAlertIcon />
        <h3 className='text-sm font-semibold ml-3'>Low On Stock</h3>
      </div>
      <div className=''>
        <DataTable columns={columns} data={products} refetch={fetchData} />
      </div>
    </Card>
  );
}
export default LowStock