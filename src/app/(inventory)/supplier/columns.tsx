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
export type Supplier = {
  id: number
  supplier: string
  products: number
  location: string
  email: string
  contact: string
  lastTransaction: string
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

export const columns: ColumnDef<Supplier>[] = [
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
    accessorKey: "supplier",
    header: ({ column }) => {
      return button({title:'Supplier', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "products",
    header: ({ column }) => {
      return button({title:'Products', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "location",
    header: ({ column }) => {
      return button({title:'Location', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return button({title:'Email', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "contact",
    header: ({ column }) => {
      return button({title:'Contact', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    accessorKey: "lastTransaction",
    header: ({ column }) => {
      return button({title:'Last Transaction', onClick:()=>{
        column.toggleSorting(column.getIsSorted() === "asc")
      }})
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const supplier = row.original
 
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
              onClick={() => navigator.clipboard.writeText(supplier.id.toString())}
            >
              Copy product ID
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