"use client"
import { useRef } from "react"
// import { useRouter } from "next/navigation"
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
  unit: number
  selling: number
  qtyPerBox: number
  sold: number
  date: string 
  total_sales: number
  income: number
  cogs: number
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

const formatDate = (dateString: string | Date) => {
  // If the input is already a Date object, just format it
  if (dateString instanceof Date) {
    return dateString.toLocaleDateString("en-US", {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  // If it's a string, first remove the ordinal suffixes (st, nd, rd, th)
  // This makes the string reliably parsable by new Date()
  const cleanedDateString = dateString.replace(/(st|nd|rd|th)/, '');
  const dateObj = new Date(cleanedDateString);

  // Always a good idea to check if the date is valid after parsing
  if (isNaN(dateObj.getTime())) {
    return "Invalid Date";
  }

  return dateObj.toLocaleDateString("en-US", {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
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
//   const router = useRouter();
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
            //   router.replace(`/products?id=${products.id}&productName=${products.product}&unitPrice=${products.unit}&sellingPrice=${products.selling}&supplierName=${products.supplier}`)
            //   dialogRef.current?.click();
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

const VariantActionCell = ({ row, table }: { row: Row<Product>, parent: Row<Product>, table: Table<Product> }) => {
  const products = row.original;
//   const parentProduct = parent.original
  const dialogRef = useRef<HTMLButtonElement>(null);
  const dialogStockRef = useRef<HTMLButtonElement>(null);
//   const router = useRouter();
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
            //   router.replace(`/products?id=${products.id}&productName=${products.product}&unitPrice=${products.unit}&sellingPrice=${products.selling}&supplierName=${products.supplier}`)
            //   dialogRef.current?.click();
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
    accessorKey: "date",
    header: ({ column }) => {
        return button({title:'Date', className:'flex', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
        }})
    },
    cell: ({ row }) => {
        // Check if it's a parent row with sub-rows
        if (row.getCanExpand()) {
        const subRows = row.original.subRows;
        if (subRows && subRows.length > 0) {
            // Map string dates to Date objects to find the min and max
            const dates = subRows.map(r => new Date(r.date));
            const minDate = new Date(Math.min(...dates.map(date => date.getTime())));
            const maxDate = new Date(Math.max(...dates.map(date => date.getTime())));
            
            const formattedMin = formatDate(minDate);
            const formattedMax = formatDate(maxDate);

            // Display as a range if min and max are different, otherwise display a single date
            const dateDisplay = formattedMin === formattedMax 
            ? formattedMin 
            : `${formattedMin} - ${formattedMax}`;
            
            return <div className="text-left">{dateDisplay}</div>;
        }
        // Fallback for parent rows without sub-rows
        return <div className="text-left">N/A</div>;
        }

        // For child rows, just format the single date
        const dateValue = row.getValue("date") as string;
        return (<div className="text-left">{formatDate(dateValue)}</div>)
    }
  },
  {
    accessorKey: "product",
    header: ({ column }) => {
      return button({title:'Product',
        onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ getValue }) => (
      <div className="flex items-center gap-2">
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
    accessorKey: "sold",
    header: ({ column }) => {
      return button({title:'Sold', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalQty = subRows.reduce((acc, r) => acc + Number(r.sold), 0);
        return <div>{totalQty}</div>
      }
      return (<div>{row.getValue("sold")}</div>)
    }
  },
  {
    accessorKey: "unit",
    header: ({ column }) => {
      return button({title:'Unit', onClick:()=>{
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
          return <div>{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div>N/A</div>
      }
      const amount = parseFloat(row.getValue("unit"))
      return <div>{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "selling",
    header: ({ column }) => {
      return button({title:'Selling', onClick:()=>{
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
          return <div>{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div>N/A</div>
      }
      const amount = parseFloat(row.getValue("selling"))
      return <div>{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "total_sales",
    header: ({ column }) => {
      return button({title:'Total Sales', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalSales = subRows.reduce((acc, r) => acc + Number(r.total_sales), 0);
        return <div>{formatted(totalSales)}</div>
      }
      return (<div>{formatted(row.getValue("total_sales"))}</div>)
    }
  },
  {
    accessorKey: "cogs",
    header: ({ column }) => {
      return button({title:'COGS', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalCogs = subRows.reduce((acc, r) => acc + Number(r.cogs), 0);
        return <div>{formatted(totalCogs)}</div>
      }
      return (<div>{formatted(row.getValue("cogs"))}</div>)
    }
  },
  {
    accessorKey: "income",
    header: ({ column }) => {
      return button({title:'Income', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalIncome = subRows.reduce((acc, r) => acc + Number(r.income), 0);
        return <div>{formatted(totalIncome)}</div>
      }
      return (<div>{formatted(row.getValue("income"))}</div>)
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