'use client'
import React, { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import { CustomButton } from '@/components/custom/custom-button'
import { FilePlus2, FileSpreadsheet, CirclePlus } from 'lucide-react'
import Loader from '../loading'
import { Product, columns } from './columns'
import { DataTable } from './data-table'
import ProductForm from './form'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { ImportDialog } from "@/components/custom/import-dialog"

// Type for pending remove data
interface PendingRemoveData {
  variantId: string;
  quantity: number;
  productName: string;
}

const WarehousePage = () => {
  const [isOpen, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[] | null>(null);

  // State for standalone remove confirmation dialog
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [pendingRemoveData, setPendingRemoveData] = useState<PendingRemoveData | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handler to trigger remove confirmation - called from ProductForm
  const handleRemoveRequest = (data: PendingRemoveData) => {
    setPendingRemoveData(data);
    setOpen(false); // Close the drawer
    // Show confirmation dialog after drawer closes
    setTimeout(() => {
      setShowRemoveConfirm(true);
    }, 300);
  };

  // Handler for confirming removal
  const handleConfirmRemove = async () => {
    if (pendingRemoveData) {
      try {
        const response = await fetch('/api/products/remove-stock', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: pendingRemoveData.variantId,
            quantity: pendingRemoveData.quantity
          }),
        });

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || errorData.message || 'Failed to remove stock')
        }

        toast.success(`Removed ${pendingRemoveData.quantity} unit(s) for ${pendingRemoveData.productName}`);
        fetchData();
      } catch (error) {
        console.error("Error:", error);
        toast.error(error instanceof Error ? error.message : "Failed to remove stock");
      }
    }
    setPendingRemoveData(null);
    setShowRemoveConfirm(false);
  };


  if (!products) return <Loader />;

  return (
    <>
      <Drawer open={isOpen} onOpenChange={setOpen} direction='right'>
        <div className="flex gap-4 items-center justify-between w-full max-w-screen">
          <PageTitle>Products</PageTitle>
          <div className="flex flex-wrap gap-2">
            <ImportDialog onSuccess={fetchData}>
              <CustomButton className="text-xs" variant="outline">
                <FilePlus2 />
                Import
              </CustomButton>
            </ImportDialog>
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
          <DataTable columns={columns} data={products} refetch={fetchData} />
        </div>
        <DrawerContent className='overflow-y-auto overflow-x-hidden'>
          <ProductForm refetch={fetchData} onRemoveRequest={handleRemoveRequest} />
        </DrawerContent>
      </Drawer>

      {/* Standalone Remove Confirmation Dialog - OUTSIDE the Drawer */}
      <AlertDialog open={showRemoveConfirm} onOpenChange={setShowRemoveConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will reduce the stock quantity for <strong>{pendingRemoveData?.productName}</strong> by {pendingRemoveData?.quantity || 0} unit(s).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setPendingRemoveData(null);
            }}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleConfirmRemove}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default WarehousePage
