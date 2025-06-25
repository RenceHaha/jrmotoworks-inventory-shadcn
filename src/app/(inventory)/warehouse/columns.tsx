"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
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

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type Product = {
  id: number
  product: string
  model: string
  type: string
  brand: string
  supplier: string
  value: number
  unit: number
  selling: number
  stock: number
}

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
        <div className={`flex ${className ?? ''}`}>
          <Button
            variant="ghost"
            onClick={onClick}
          >
            {title}
            <ArrowDownUp className="max-w-[12px] max-h-[12px]"/>
          </Button>
        </div>
      )
}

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
      return button({title:'Product', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "model",
    header: ({ column }) => {
      return button({title:'Motor Model', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "type",
    header: ({ column }) => {
      return button({title:'Type', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "brand",
    header: ({ column }) => {
      return button({title:'Brand', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "supplier",
    header: ({ column }) => {
      return button({title:'Supplier', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "value",
    header: ({ column }) => {
      return button({title:'Value', className:'justify-end', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
    cell: ({ row }) => {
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
    cell: ({ row }) =>{
      return (<div className="text-right">{row.getValue("stock")}</div>)
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const products = row.original
 
      return (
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
              Copy payment ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Add Stock</DropdownMenuItem>
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem>Remove</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]