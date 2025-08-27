"use client"
import { ColumnDef, Row } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
import { ArrowDownUp } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DrawerTrigger } from "@/components/ui/drawer"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type Supplier = {
  id: number
  supplier: string
  products: number
  location: string
  lastTransaction: string
}

export type DialogWarningRef = {
  triggerClick: () => void;
};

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

const ActionsCell = ({ row }: { row: Row<Supplier> }) => {
  const supplier = row.original;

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
          <DropdownMenuItem>View</DropdownMenuItem>
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full" 
              onClick={()=> {
                  localStorage.setItem("mode", "Edit")
                  localStorage.setItem("supplierID", String(supplier.id))
                }}>
              Edit
            </DropdownMenuItem>
          </DrawerTrigger>
          <DrawerTrigger className="flex w-full">
            <DropdownMenuItem className="flex w-full" 
              onClick={()=> {
                  localStorage.setItem("mode", "Remove")
                  localStorage.setItem("supplierID", String(supplier.id))
                }}>
              Remove
            </DropdownMenuItem>
          </DrawerTrigger>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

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
    header: "Location",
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
    cell: ({ row }) => <ActionsCell row={row} />,
  },
]