"use client"
import { ColumnDef } from "@tanstack/react-table"
import { ChevronDown, ChevronUp } from "lucide-react"
import { ArrowDownUp } from "lucide-react"
import { Button } from "@/components/ui/button"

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
  qtyPerBox: number
  purchase_qty: number
  date: string
  total_cost: number
  per_piece: number
  subRows?: Product[]
}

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

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "date",
    header: ({ column }) => {
      return button({
        title: 'Date', className: 'flex', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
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
      return button({
        title: 'Product',
        onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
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
    cell: ({ row }) => {
      const subRows = row.original.subRows;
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
    accessorKey: "purchase_qty",
    header: ({ column }) => {
      return button({
        title: 'Stock', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalQty = subRows.reduce((acc, r) => acc + Number(r.purchase_qty), 0);
        return <div>{totalQty}</div>
      }
      return (<div>{row.getValue("purchase_qty")}</div>)
    }
  },
  {
    accessorKey: "unit",
    header: ({ column }) => {
      return button({
        title: 'Unit', onClick: () => {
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
          return <div>{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div>N/A</div>
      }
      const amount = parseFloat(row.getValue("unit"))
      return <div>{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "per_piece",
    header: ({ column }) => {
      return button({
        title: 'Per Piece', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.getCanExpand()) {
        if (subRows && subRows.length > 0) {
          const values = subRows.map(r => r.per_piece as number);
          const min = Math.min(...values);
          const max = Math.max(...values);
          return <div>{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div>N/A</div>
      }
      const amount = parseFloat(row.getValue("per_piece"))
      return <div>{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "total_cost",
    header: ({ column }) => {
      return button({
        title: 'Total Cost', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalCost = subRows.reduce((acc, r) => acc + Number(r.total_cost), 0);
        return <div>{formatted(totalCost)}</div>
      }
      return (<div>{formatted(row.getValue("total_cost"))}</div>)
    }
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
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