'use client';
import React from 'react'
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DataTable } from './data-table';
import { columns, Product } from './columns';
import Loader from '@/app/(inventory)/loading';
import { Suspense } from 'react';

const TableWrapper = () => {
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
    <Suspense>
      <DataTable columns={columns} data={products} refetch={fetchData} />
    </Suspense>
  );
}
export default TableWrapper