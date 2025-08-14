'use client';
import React from 'react'
import { useEffect, useState } from 'react';
import { DataTable } from './data-table';
import { columns, Product } from './columns';
import Loader from '@/app/(inventory)/loading';
import { Suspense } from 'react';

const TableWrapper = () => {
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    };
    fetchData();
  }, []);

  if (!products) return <Loader />;

  return (
    <Suspense>
      <DataTable columns={columns} data={products} />
    </Suspense>
  );
}
export default TableWrapper