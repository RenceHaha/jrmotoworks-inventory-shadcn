'use client';
import React from 'react'
import { useEffect, useState } from 'react';
import { DataTable } from './data-table';
import { columns, Supplier } from './columns';
import Loader from '@/app/(inventory)/loading';

const TableWrapper = () => {
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/api/suppliers');
      const data = await res.json();
      setSuppliers(data);
    };
    fetchData();
  }, []);

  if (!suppliers) return <Loader />;

  return <DataTable columns={columns} data={suppliers} />;
}
export default TableWrapper