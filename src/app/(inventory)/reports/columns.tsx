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
  value: number
  unit: number
  selling: number
  stock: number
  qtyPerBox: number
  sold: number
  purchases: number
  sales: number
  income: number
  removed: number
  losses: number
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
    accessorKey: "value",
    header: ({ column }) => {
      return button({
        title: 'Value', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.getCanExpand()) {
        const totalValue = subRows?.reduce((acc, r) => acc + Number(r.value), 0) ?? 0;
        return <div>{formatted(totalValue)}</div>
      }
      const amount = parseFloat(row.getValue("value"))
      return <div>{formatted(amount)}</div>
    },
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
    accessorKey: "selling",
    header: ({ column }) => {
      return button({
        title: 'Selling', onClick: () => {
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
          return <div>{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
        }
        return <div>N/A</div>
      }
      const amount = parseFloat(row.getValue("selling"))
      return <div>{formatted(amount)}</div>
    },
  },
  {
    accessorKey: "purchases",
    header: ({ column }) => {
      return button({
        title: 'Purchases', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalPurchases = subRows.reduce((acc, r) => acc + Number(r.purchases), 0);
        return <div>{formatted(totalPurchases)}</div>
      }
      return (<div>{formatted(row.getValue("purchases"))}</div>)
    }
  },
  {
    accessorKey: "sales",
    header: ({ column }) => {
      return button({
        title: 'Sales', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalSales = subRows.reduce((acc, r) => acc + Number(r.sales), 0);
        return <div>{formatted(totalSales)}</div>
      }
      return (<div>{formatted(row.getValue("sales"))}</div>)
    }
  },
  {
    accessorKey: "income",
    header: ({ column }) => {
      return button({
        title: 'Income', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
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
    accessorKey: "removed",
    header: ({ column }) => {
      return button({
        title: 'Removed', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalRemoved = subRows.reduce((acc, r) => acc + Number(r.removed || 0), 0);
        return <div>{totalRemoved}</div>
      }
      return (<div>{row.getValue("removed") || 0}</div>)
    }
  },
  {
    accessorKey: "losses",
    header: ({ column }) => {
      return button({
        title: 'Losses', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalLosses = subRows.reduce((acc, r) => acc + Number(r.losses || 0), 0);
        return <div className="text-red-600">{formatted(totalLosses)}</div>
      }
      const losses = Number(row.getValue("losses") || 0);
      return (<div className={losses > 0 ? "text-red-600" : ""}>{formatted(losses)}</div>)
    }
  },
  {
    accessorKey: "sold",
    header: ({ column }) => {
      return button({
        title: 'Sold', onClick: () => {
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      })
    },
    cell: ({ row }) => {
      const subRows = row.original.subRows;
      if (row.depth === 0 && subRows && subRows.length > 0) {
        const totalSold = subRows.reduce((acc, r) => acc + Number(r.sold), 0);
        return <div>{totalSold}</div>
      }
      return (<div>{row.getValue("sold")}</div>)
    }
  },
  {
    accessorKey: "stock",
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
        const totalStock = subRows.reduce((acc, r) => acc + Number(r.stock), 0);
        return <div>{totalStock}</div>
      }
      return (<div>{row.getValue("stock")}</div>)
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