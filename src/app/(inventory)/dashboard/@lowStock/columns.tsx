"use client"
import { ColumnDef, Row, Table } from "@tanstack/react-table"
import { MoreHorizontal, ArrowDownUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DrawerTrigger } from "@/components/ui/drawer"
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

const DisableItem = ({
  row,
  table,
}: {
  row: Row<Product>;
  table: Table<Product>;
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
            This action will disable/hide the variant from the list. <br />
            <br />
            If you wish to make the variant appear, you can re-enable it on the settings.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="hover:bg-blend-lighten"
            onClick={async () => {
              const item = row.original
              console.log(`Disabling variant id: ${item.id}`);

              const response = await fetch("/api/products/disable-variant", {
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
              toast.success("Successfully disabled")
            }}
          >
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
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
          <DisableItem row={row} table={table} />
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export const columns: ColumnDef<Product>[] = [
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
      return button({
        title: 'Stock', className: 'justify-end', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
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