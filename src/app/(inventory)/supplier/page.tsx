"use client";

import React, { useState, useEffect } from 'react';
import PageTitle from '@/components/compiled-components/page-title';
import { CustomButton } from '@/components/custom/custom-button';
import { CirclePlus, History } from 'lucide-react';
import Loader from '../loading';
import { Supplier, columns } from './columns';
import { DataTable } from './data-table';
import {
  Drawer,
  DrawerContent,
} from "@/components/ui/drawer";
import SupplierForm from './form';

const SupplierPage = () => {
  const [isOpen, setOpen] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);

  async function fetchData(){
      const res = await fetch('/api/suppliers');
      const data = await res.json();
      setSuppliers(data);
  }


  useEffect(() => {
    fetchData();
  }, []);

  if (!suppliers) return <Loader />;

  return (
    <>
      <Drawer open={isOpen} onOpenChange={setOpen} direction='right'>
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
          <DataTable columns={columns} data={suppliers} refetch={fetchData}/>
        </div>
        <DrawerContent>
          <SupplierForm refetch={fetchData}/>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default SupplierPage;
