"use client"
import { useRef } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef, Row, Table } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
import { ArrowDownUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DialogWarning } from "@/components/custom/dialog-product-delete"
import { DialogStockRemove } from "@/components/custom/dialog-stock-remove"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type Product = {
  id: number
  product: string
  model: string
  category: string
  brand: string
  supplier: string
  value: number
  unit: number
  selling: number
  stock: number
  qtyPerBox: number
}

export type DialogWarningRef = {
  triggerClick: () => void;
};

export type DialogStockRemoveRef = {
  triggerClick: () => void;
};

const formatted = (amount: number) =>{
  return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "PHP",
        }).format(amount)
}

const button = ({title, onClick, className} : 
  {
    title: string;
    onClick: () => void;
    className?: string;
  }) => {
  return (
        <div className={`flex items-center ${className ?? ''}`}>
          {title}
          <Button
            variant="ghost"
            onClick={onClick}
            className="text-xs"
            size='sm'
          >
            <ArrowDownUp className="max-w-[12px] max-h-[12px]"/>
          </Button>
        </div>
      )
}

const VariantActionCell = ({ row, table }: { row: Row<Product>, table: Table<Product> }) => {
  const products = row.original;
  const dialogRef = useRef<HTMLButtonElement>(null);
  const dialogStockRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const { refetch } = table.options.meta as { refetch: () => void };
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              router.replace(`/products/add-stock?id=${products.id}&product-name=${products.product}&model=${products.model}&category=${products.category}&brand=${products.brand}&supplier=${products.supplier}&unit=${products.unit}&selling=${products.selling}&qty-per-box=${products.qtyPerBox}`)
              // router.replace(`/products/add-stock?productName=${products.product}&supplier=${products.supplier}&unitPrice=${products.unit}&sellingPrice=${products.selling}`)
            }}
          >
            Add Stock
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              router.replace(`/products?id=${products.id}&productName=${products.product}&unitPrice=${products.unit}&sellingPrice=${products.selling}&supplierName=${products.supplier}`)
              dialogRef.current?.click();
            }}
          >
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DialogWarning apiUrl="/api/products/remove-variant" currentPath="/products" onSuccess={() => refetch()}>
        <Button ref={dialogRef} className="hidden">
          Remove
        </Button>
      </DialogWarning>
      <DialogStockRemove apiUrl="/api/products/remove-stock" currentPath="/products" onSuccess={() => refetch()}>
        <Button ref={dialogStockRef} className="hidden">
          Remove Stock
        </Button>
      </DialogStockRemove>
    </>
  );
};

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "product",
    header: ({ column }) => {
      return button({title:'Product',
        onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row, getValue }) => (
      <div style={{ paddingLeft: `${row.depth}rem` }} className="flex items-center gap-2">
        {getValue() as string}
      </div>
    ),
  },
  {
    accessorKey: "model",
    header: 'Model',
  },
  {
    accessorKey: "brand",
    header: 'Brand',
  },
  {
    accessorKey: "supplier",
    header: 'Supplier',
  },
  {
    accessorKey: "unit",
    header: 'Unit',
    cell: ({ row }) => { return (`${formatted(parseFloat(row.getValue("unit"))) ?? ''}`) }
  },
  {
    accessorKey: "selling",
    header: 'Selling',
    cell: ({ row }) => { return (`${formatted(parseFloat(row.getValue("selling"))) ?? ''}`) }
  },
  {
    accessorKey: "stock",
    header: ({ column }) => {
      return button({title:'Stock',className:'justify-end', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      return (<div className="text-right">{row.getValue("stock")}</div>)
    }
  },
  {
    id: "actions",
    cell: ({ row, table }) => (
      <div className="flex items-center gap-2">
        <VariantActionCell row={row} table={table} />
      </div>
    ),
  },
]