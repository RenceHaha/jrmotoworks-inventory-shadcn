"use client"
import { useRef } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef, Row, Table } from "@tanstack/react-table"
import { ChevronDown, ChevronUp, MoreHorizontal } from "lucide-react"
import { ArrowDownUp } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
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
  subRows?: Product[]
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

const ActionsCell = ({ row, table }: { row: Row<Product>, table: Table<Product> }) => {
  const products = row.original;
  const dialogRef = useRef<HTMLButtonElement>(null);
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
          <DropdownMenuItem
            onClick={() => navigator.clipboard.writeText(products.id.toString())}
          >
            Copy product ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>New</DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              router.replace(`/products/edit-product?id=${products.id}`)
            }}
          >
            Edit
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
      <DialogWarning apiUrl="/api/products/remove-product" currentPath="/products" onSuccess={() => refetch()}>
        <Button ref={dialogRef} className="hidden">
          Remove
        </Button>
      </DialogWarning>
    </>
  );
};

const VariantActionCell = ({ row, parent, table }: { row: Row<Product>, parent: Row<Product>, table: Table<Product> }) => {
  const products = row.original;
  const parentProduct = parent.original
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
          <DropdownMenuItem
            onClick={() => navigator.clipboard.writeText(products.id.toString())}
          >
            Copy variant ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              router.replace(`/products/add-stock?id=${products.id}&product-name=${products.product}&model=${parentProduct.model}&category=${parentProduct.category}&brand=${parentProduct.brand}&supplier=${products.supplier}&unit=${products.unit}&selling=${products.selling}&qty-per-box=${parentProduct.qtyPerBox}`)
              // router.replace(`/products/add-stock?productName=${products.product}&supplier=${products.supplier}&unitPrice=${products.unit}&sellingPrice=${products.selling}`)
            }}
          >
            Add Stock
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              // window.location.href = `/products/add-stock?id=${products.id}`;
              router.replace(`/products?id=${products.id}`)
              dialogStockRef.current?.click();
              // router.replace(`/products/add-stock?productName=${products.product}&supplier=${products.supplier}&unitPrice=${products.unit}&sellingPrice=${products.selling}`)
            }}
          >
            Remove Stock
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              router.replace(`/products/edit-variant?id=${products.id}`)
            }}
          >
              Edit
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
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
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
    accessorKey: "category",
    header: 'Category',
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
    accessorKey: "qtyPerBox",
    header: 'Qty/Box',
  },
  {
    accessorKey: "value",
    header: ({ column }) => {
      return button({title:'Value', className:'justify-end', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.getCanExpand()) {
        const totalValue = subRows?.reduce((acc, r) => acc + Number(r.value), 0) ?? 0;
        return <div className="text-right">{formatted(totalValue)}</div>
      }
      const amount = parseFloat(row.getValue("value"))
      return <div className="text-right">{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "unit",
    header: ({ column }) => {
      return button({title:'Unit', className:'justify-end', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.getCanExpand()) {
        if (subRows && subRows.length > 0) {
          const values = subRows.map(r => r.unit as number);
          const min = Math.min(...values);
          const max = Math.max(...values);
          return <div className="text-right">{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div className="text-right">N/A</div>
      }
      const amount = parseFloat(row.getValue("unit"))
      return <div className="text-right">{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "selling",
    header: ({ column }) => {
      return button({title:'Selling', className:'justify-end', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.getCanExpand()) {
        if (subRows && subRows.length > 0) {
          const values = subRows.map(r => r.selling as number);
          const min = Math.min(...values);
          const max = Math.max(...values);
          return <div className="text-right">{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div className="text-right">N/A</div>
      }
      const amount = parseFloat(row.getValue("selling"))
      return <div className="text-right">{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "stock",
    header: ({ column }) => {
      return button({title:'Stock',className:'justify-end', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalStock = subRows.reduce((acc, r) => acc + Number(r.stock), 0);
        return <div className="text-right">{totalStock}</div>
      }
      return (<div className="text-right">{row.getValue("stock")}</div>)
    }
  },
  {
    id: "actions",
    cell: ({ row, table }) => (
      <div className="flex items-center gap-2">
        {row.getCanExpand() ? (
          <ActionsCell row={row} table={table} />
        ) : (
          <VariantActionCell row={row} parent={row.getParentRow() as Row<Product>} table={table} />
        )}
        {row.getCanExpand() ? (
          <button
            {...{
              onClick: row.getToggleExpandedHandler(),
              style: { cursor: 'pointer' },
            }}
          >
            {row.getIsExpanded() ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
          </button>
        ) : (
          ''
        )}
      </div>
    ),
  },
]