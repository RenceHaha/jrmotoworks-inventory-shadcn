"use client"

import * as React from "react"
import { z } from "zod"
import {
  DrawerTrigger,
} from "@/components/ui/drawer"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { getUnitSymbol } from "@/lib/stock-types"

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
  stockType?: 'counted' | 'uncounted' | 'measured'
  unitOfMeasure?: string
  subRows?: Product[]
}

export const schema = z.object({
  id: z.number(),
  product: z.string(),
  model: z.string(),
  brand: z.string(),
  category: z.string(),
  supplier: z.string(),
  unit: z.number(),
  selling: z.number(),
  qtyPerBox: z.number(),
})

export type DialogWarningRef = {
  triggerClick: () => void;
};

export type DialogStockRemoveRef = {
  triggerClick: () => void;
};

const formatted = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PHP",
  }).format(amount)
}

const button = ({ title, onClick, className }:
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
        <ArrowDownUp className="max-w-[12px] max-h-[12px]" />
      </Button>
    </div>
  )
}



const RemoveItem = ({
  row,
  recordType,
}: {
  row: Row<Product>;
  table: Table<Product>;
  recordType: "variant" | "product";
}) => {
  return (
    <AlertDialog modal={false}>
      <AlertDialogTrigger asChild>
        <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
          Remove
        </DropdownMenuItem>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action may affect existing records, such as sales and purchases
            {recordType === "product" ? <span className="font-bold text-black"> including the variants</span> : null}. <br />
            <br />
            If you wish to remove the {recordType} without affecting the sales and
            purchases, consider disabling it instead.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="hover:bg-blend-lighten"
            onClick={async () => {
              // delete the data from database
              console.log(`Deleting ${recordType} id: ${row.original.id}`);
            }}
          >
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const DisableItem = ({
  row,
  table,
  recordType,
}: {
  row: Row<Product>;
  table: Table<Product>;
  recordType: "variant" | "product";
}) => {
  const { refetch } = table.options.meta as { refetch: () => void };
  return (
    <AlertDialog modal={false}>
      <AlertDialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          Disable
        </DropdownMenuItem>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action will disable/hide the {recordType} from the list{recordType === "product" ? <span className="font-medium text-black"> including the variants</span> : null}. <br />
            <br />
            If you wish to make the {recordType} appear, you can re-enable it on the settings.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="hover:bg-blend-lighten"
            onClick={async () => {
              // delete the data from database
              const item = row.original
              console.log(`Disabling ${recordType} id: ${item.id}`);
              let apiUrl: string;
              if (recordType === "product") {
                apiUrl = "/api/products/disable-product"
              } else {
                apiUrl = "/api/products/disable-variant"
              }

              const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: item.id })
              })

              if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Network response was not ok')
              }

              refetch();
              toast.success("Successfuly disabled")
            }}
          >
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};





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
          <DropdownMenuItem
            onClick={() => router.replace(`/products/product-entry?id=${products.id}&product-name=${products.product}&model=${products.model}&category=${products.category}&brand=${products.brand}&supplier=${products.supplier}&qty-per-box=${products.qtyPerBox}`)}
          >
            New old
          </DropdownMenuItem>
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full"
              onClick={() => {
                localStorage.setItem("mode", "New Variant")
                localStorage.removeItem("variantID")
                localStorage.setItem("productID", String(products.id))
              }}>
              New
            </DropdownMenuItem>
          </DrawerTrigger>
          <DropdownMenuItem
            onClick={() => {
              router.replace(`/products/edit-product?id=${products.id}`)
            }}
          >
            Edit
          </DropdownMenuItem>
          <DisableItem row={row} table={table} recordType="product" />
          <RemoveItem row={row} table={table} recordType="product" />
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


const VariantActionCell = ({ row, table }: { row: Row<Product>, table: Table<Product> }) => {
  const products = row.original;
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
          {/* <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator /> */}
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full"
              onClick={() => {
                localStorage.setItem("mode", "Add Stock")
                localStorage.setItem("variantID", String(products.id))
              }}>
              Add Stock
            </DropdownMenuItem>
          </DrawerTrigger>
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full"
              onClick={() => {
                localStorage.setItem("mode", "Edit Variant")
                localStorage.setItem("variantID", String(products.id))
              }}>
              Edit
            </DropdownMenuItem>
          </DrawerTrigger>
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full"
              onClick={() => {
                localStorage.setItem("mode", "Adjust Stock")
                localStorage.setItem("variantID", String(products.id))
                localStorage.setItem("stocks", String(products.stock))
              }}>
              Adjust Stock
            </DropdownMenuItem>
          </DrawerTrigger>
          <DisableItem row={row} table={table} recordType="variant" />
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full" variant="destructive"
              onClick={() => {
                localStorage.setItem("mode", "Remove Stock")
                localStorage.setItem("stocks", String(products.stock))
                localStorage.setItem("variantID", String(products.id))
              }}>
              Remove Stock
            </DropdownMenuItem>
          </DrawerTrigger>
          <RemoveItem row={row} table={table} recordType="variant" />
        </DropdownMenuContent>
      </DropdownMenu>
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
      return button({
        title: 'Product',
        onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row, getValue }) => (
      <div style={{ paddingLeft: `${row.depth}rem` }} className="flex items-center gap-2 font-medium">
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
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      // For parent rows, show unique brands from variants
      if (row.getCanExpand() && subRows && subRows.length > 0) {
        const uniqueBrands = [...new Set(subRows.map(r => r.brand).filter(Boolean))];
        if (uniqueBrands.length === 0) return '';
        if (uniqueBrands.length === 1) return <div>{uniqueBrands[0]}</div>;
        return <div>{uniqueBrands.join(', ')}</div>;
      }
      return <div>{row.original.brand || ''}</div>;
    },
  },
  {
    accessorKey: "supplier",
    header: 'Supplier',
  },
  {
    accessorKey: "qtyPerBox",
    header: 'Qty/Box',
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      // For parent rows, show range if different values
      if (row.getCanExpand() && subRows && subRows.length > 0) {
        const values = subRows.map(r => r.qtyPerBox).filter(v => v != null && v > 0);
        if (values.length === 0) return '';
        const min = Math.min(...values);
        const max = Math.max(...values);
        return <div>{min === max ? min : `${min} - ${max}`}</div>;
      }
      return <div>{row.original.qtyPerBox || ''}</div>;
    },
  },
  {
    accessorKey: "value",
    header: ({ column }) => {
      return button({
        title: 'Value', className: 'justify-end', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.getCanExpand()) {
        const totalValue = subRows?.reduce((acc, r) => acc + Number(r.value), 0) ?? 0;
        return <div className="text-right">{formatted(totalValue)}</div>
      }
      const amount = parseFloat(row.getValue("value") ?? 0)
      return <div className="text-right">{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "unit",
    header: ({ column }) => {
      return button({
        title: 'Unit', className: 'justify-end', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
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
      const amount = parseFloat(row.getValue("unit") ?? 0)
      return <div className="text-right">{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "selling",
    header: ({ column }) => {
      return button({
        title: 'Selling', className: 'justify-end', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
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
      const amount = parseFloat(row.getValue("selling") ?? 0)
      return <div className="text-right">{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "stock",
    header: ({ column }) => {
      return button({
        title: 'Stock', className: 'justify-end', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      const stockType = row.original.stockType || 'counted';
      const unitOfMeasure = row.original.unitOfMeasure || 'pcs';

      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalStock = subRows.reduce((acc, r) => acc + Number(r.stock), 0);
        // For parent rows, show aggregate with badge if special stock type
        if (stockType === 'uncounted') {
          return (
            <div className="flex items-center justify-end gap-1">
              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] px-1.5">
                Needs Count
              </Badge>
            </div>
          );
        }
        if (stockType === 'measured') {
          return (
            <div className="flex items-center justify-end gap-1">
              <span>{totalStock.toFixed(2)}</span>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] px-1.5">
                {getUnitSymbol(unitOfMeasure)}
              </Badge>
            </div>
          );
        }
        return <div className="text-right">{totalStock}</div>
      }

      // Variant row display
      const stock = Number(row.getValue("stock") || 0);
      if (stockType === 'uncounted') {
        return (
          <div className="flex items-center justify-end gap-1">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] px-1.5">
              Needs Count
            </Badge>
          </div>
        );
      }
      if (stockType === 'measured') {
        return (
          <div className="flex items-center justify-end gap-1">
            <span className={stock <= 0 ? 'text-red-500' : stock <= 5 ? 'text-orange-500' : ''}>
              {stock.toFixed(2)}
            </span>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] px-1.5">
              {getUnitSymbol(unitOfMeasure)}
            </Badge>
          </div>
        );
      }

      return (
        <div className={`text-right ${stock <= 0 ? 'text-red-500' : stock <= 5 ? 'text-orange-500' : ''}`}>
          {stock}
        </div>
      );
    }
  },
  {
    id: "actions",
    cell: ({ row, table }) => (
      <div className="flex items-center gap-2">
        {row.original.subRows ? (
          <ActionsCell row={row} table={table} />
        ) : (
          <VariantActionCell row={row} table={table} />
        )}
        {row.getCanExpand() ? (
          <button
            {...{
              onClick: row.getToggleExpandedHandler(),
              style: { cursor: 'pointer' },
            }}
          >
            {row.getIsExpanded() ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        ) : (
          ''
        )}
      </div>
    ),
  },
]
