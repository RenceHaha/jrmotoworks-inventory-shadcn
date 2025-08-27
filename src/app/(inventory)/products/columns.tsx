"use client"

import * as React from "react"
import { z } from "zod"
import { useIsMobile } from "@/hooks/use-mobile"
import { toast } from "sonner"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { CustomInputCurrency } from "@/components/custom/custom-input-currency"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CustomCombobox } from "@/components/custom/custom-combobox"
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import LabelRequired from '@/components/custom/label-star'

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
          <DropdownMenuItem
            onClick={() => router.replace(`/products/product-entry?id=${products.id}&product-name=${products.product}&model=${products.model}&category=${products.category}&brand=${products.brand}&supplier=${products.supplier}&qty-per-box=${products.qtyPerBox}`) }
          >
            New
          </DropdownMenuItem>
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
          {/* <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator /> */}
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <DrawerItem row={row} parentRow={parent} refetch={refetch} label="Add Stock" formType="add-stock"/>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <DrawerItem row={row} parentRow={parent} refetch={refetch} label="Edit Variant" formType="edit-variant"/>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()} variant="destructive">
            <DrawerItem row={row} parentRow={parent} refetch={refetch} label="Remove Stock" itemType="destructive" formType="remove-stock"/>
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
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

function DrawerItem({ row, parentRow, refetch, formType, label, itemType }: { 
  row: Row<Product>, 
  parentRow: Row<Product>, 
  label: string,
  itemType?: "destructive" | "default"
  formType : "add-stock" | "remove-stock" | "edit-variant" | "remove",
  refetch : ()=> void
},
) {
  const isMobile = useIsMobile()
  const item = row.original
  const parentItem = parentRow.original
  const [isOpen, setIsOpen] = React.useState(false)
  const closeButton = useRef<HTMLButtonElement>(null)


  const FormSchema = z.object({
    productName: z
      .string()
      .min(1, {
        message: "Product name can't be empty.",
      }),
    model: z
      .string()
      .optional()
    ,
    category: z
      .string()
      .min(1, {
        message: "Category can't be empty.",
      }),
    brand: z
      .string()
      .optional(),
    supplier: z
      .string()
      .min(1, {
        message: "Supplier can't be empty.",
      }),
    unitPrice: z
      .coerce
      .number()
      .min(1, {
        message: "Unit price can't be empty.",
      }),
    sellingPrice: z
      .coerce
      .number()
      .min(1, {
        message: "Selling price can't be empty.",
      }),
    quantityPerBox: z
      .coerce
      .number()
      .optional(),
    partialQuantity: z
      .coerce
      .number()
      .optional(),
    boxQuantity: z
      .coerce
      .number()
      .optional(),
    isNewUnitPrice: z
      .coerce
      .boolean(),
    isNewSellingPrice: z
      .coerce
      .boolean(),
    isNewSupplier: z
      .coerce
      .boolean(),
    totalQuantity: z
      .coerce
      .number()
      .optional(),
    removeQuantity: z
      .coerce
      .number()
      .max(item.stock, { message: "Stocks to remove cannot be more than the actual stock"})
      .optional()
  })

  const form = useForm<z.infer<typeof FormSchema>>({
      resolver: zodResolver(FormSchema),
      defaultValues: {
        productName: item.product,
        model: parentItem.model?? '',
        category: parentItem.category,
        brand: parentItem.brand,
        supplier: item.supplier,
        unitPrice: item.unit,
        sellingPrice: item.selling,
        quantityPerBox: parentItem.qtyPerBox,
        boxQuantity: 0,
        partialQuantity: 0,
        isNewUnitPrice: false,
        isNewSellingPrice: false,
        isNewSupplier: false,
        totalQuantity: 0,
        removeQuantity: 0,
      },
    })

    React.useEffect(() => {
      const subscription = form.watch((value, { name }) => {
        if (name === 'boxQuantity' || name === 'partialQuantity' || name === 'quantityPerBox') {
          const boxQty = Number(value.boxQuantity) || 0;
          const partialQty = Number(value.partialQuantity) || 0;
          const qtyPerBox = Number(value.quantityPerBox) || 0;
          const total = (boxQty * qtyPerBox) + partialQty;
          form.setValue('totalQuantity', total);
        }
      });
      return () => subscription.unsubscribe();
    }, [form]);

   async function onSubmit() {
      try {
        const formValues = form.getValues();
        let payload;
        let apiEndpoint;
        let successMessage;

        switch (formType) {
          case 'add-stock':
            apiEndpoint = '/api/products/add-stock';
            successMessage = 'Stock added successfully!';
            payload = {
              ...formValues,
              variantId: item.id,
              unitPrice: Number(formValues.unitPrice),
              sellingPrice: Number(formValues.sellingPrice),
              quantityPerBox: Number(formValues.quantityPerBox),
              boxQuantity: Number(formValues.boxQuantity) || 0,
              partialQuantity: Number(formValues.partialQuantity) || 0,
              isNewUnitPrice: Number(formValues.unitPrice) !== Number(item.unit),
              isNewSellingPrice: Number(formValues.sellingPrice) !== Number(item.selling),
              isNewSupplier: formValues.supplier !== item.supplier,
            };
            break;
          case 'edit-variant':
            apiEndpoint = '/api/products/edit-variant';
            successMessage = 'Variant updated successfully!';
            payload = {
              id: item.id,
              unitPrice: Number(formValues.unitPrice),
              sellingPrice: Number(formValues.sellingPrice),
              supplier: formValues.supplier,
            };
            break;
          case 'remove-stock':
            apiEndpoint = '/api/products/remove-stock';
            successMessage = 'Stock removed successfully!';
            payload = {
              variantId: item.id,
              quantity: formValues.removeQuantity,
            };
            break;
          default:
            toast.error('Invalid form type.');
            return;
        }

        const response = await fetch(apiEndpoint, {
          method: 'POST', 
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          try {
            const errorData = JSON.parse(errorText);
            throw new Error(errorData.details || errorData.error || 'Network response was not ok');
          } catch {
            throw new Error(errorText || 'An unknown error occurred');
          }
        }

        toast.success(successMessage);
        closeButton.current?.click();
        refetch();
      } catch (error) {
        if (error instanceof Error) {
          console.error("Error submitting form:", error.message);
          toast.error(error.message);
        } else {
          console.error("An unexpected error occurred:", error);
          toast.error("An unexpected error occurred.");
        }
      }
    }

  return (
    
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <p>{label}</p>
      </DrawerTrigger>
      <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <DrawerContent>
          <DrawerHeader className="gap-1">
            <DrawerTitle className={`${itemType && itemType == 'destructive' ? 'text-destructive' : ''}`}>{label}</DrawerTitle>
            <DrawerDescription className="hidden">Adding a stock to {item.product}</DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-4 overflow-y-auto px-4">
            
              <Collapsible
                open={isOpen}
                onOpenChange={setIsOpen}
                className="flex w-full flex-col justify-end gap-4"
              >
                <div className="flex flex-col gap-3">
                  <FormField
                        control={form.control}
                        name="productName"
                        render={({ field }) => (
                          <FormItem className='mt-2'>
                            <FormLabel htmlFor="productName" className='text-xs'>Product Name<LabelRequired /></FormLabel>
                            <FormControl>
                              <Input
                                  placeholder="Name of the product"
                                  className='font-light text-xs'
                                  readOnly={formType == 'add-stock' || formType == 'remove-stock' ? true : false}
                                  {...field}
                              />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                          </FormItem>
                        )}
                      />
                </div>
                <div>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" size="sm" className="w-fit text-xs">
                      {isOpen ? 'Hide' : 'Open'} Details
                      {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </Button>
                  </CollapsibleTrigger>
                </div>
                <CollapsibleContent className="flex w-full">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-3">
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem className='mt-2'>
                            <FormLabel className='text-xs' htmlFor="category">Category</FormLabel>
                            <FormControl>
                              <Input
                                  placeholder="Category (Oil/Part)"
                                  className='font-light text-xs bg-secondary'
                                  readOnly={formType == 'add-stock' || formType == 'remove-stock' ? true : false}
                                  {...field}
                              />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <FormField
                        control={form.control}
                        name="brand"
                        render={({ field }) => (
                          <FormItem className='mt-2'>
                            <FormLabel className='text-xs' htmlFor="brand">Brand</FormLabel>
                            <FormControl>
                              <Input
                                  placeholder="Name of the brand"
                                  className='font-light text-xs bg-secondary'
                                  readOnly={formType == 'add-stock' || formType == 'remove-stock' ? true : false}
                                  {...field}
                              />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <FormField
                        control={form.control}
                        name="model"
                        render={({ field }) => (
                          <FormItem className='mt-2'>
                            <FormLabel className='text-xs' htmlFor="model">Model</FormLabel>
                            <FormControl>
                              <Input
                                  placeholder="Name of the motorcycle model"
                                  className='font-light text-xs bg-secondary'
                                  readOnly={formType == 'add-stock' || formType == 'remove-stock' ? true : false}
                                  {...field}
                              />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <FormField
                        control={form.control}
                        name="quantityPerBox"
                        render={({ field }) => (
                          <FormItem className='mt-2'>
                            <FormLabel className='text-xs' htmlFor="quantityPerBox">Qty / Box</FormLabel>
                            <FormControl>
                              <Input
                                  placeholder="Amount of items per box"
                                  className='font-light text-xs bg-secondary'
                                  readOnly={formType == 'add-stock' ? true : false}
                                  {...field}
                              />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-3">
                  <FormField
                    control={form.control}
                    name="supplier"
                    render={({ field }) => (
                      <FormItem className='mt-2'>
                        <FormLabel className='text-xs' htmlFor="supplier">Supplier</FormLabel>
                        <FormControl>
                          <CustomCombobox
                              apiEndpoint="/api/combo/suppliers"
                              fieldLabel="supplier"
                              value={field.value}
                              onChange={field.onChange}
                              disable={formType !== 'add-stock' && formType !== 'edit-variant'}
                            />
                        </FormControl>
                        <FormMessage className='text-xs font-light' />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-2">
                <div className="flex flex-col gap-3">
                    <FormField
                      control={form.control}
                      name="unitPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-xs' htmlFor="unitPrice">Unit Price<LabelRequired /></FormLabel>
                          <FormControl>
                            <CustomInputCurrency
                              placeholder="0.00"
                              className={`font-light text-xs ${formType === 'remove-stock' || formType === 'remove' ? 'bg-secondary' : ''}`}
                              readOnly={formType !== 'add-stock' && formType !== 'edit-variant'}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className='text-xs font-light'/>
                        </FormItem>
                      )}
                    />
                </div>
                <div className="flex flex-col gap-3">
                  <FormField
                      control={form.control}
                      name="sellingPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-xs' htmlFor="sellingPrice">Selling Price<LabelRequired /></FormLabel>
                          <FormControl>
                            <CustomInputCurrency
                              placeholder="0.00"
                              className={`font-light text-xs ${formType === 'remove-stock' || formType === 'remove' ? 'bg-secondary' : ''}`}
                              readOnly={formType !== 'add-stock' && formType !== 'edit-variant'}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className='text-xs font-light' />
                        </FormItem>
                      )}
                    />
                </div>
                {formType === 'add-stock' && (
                  <>
                    <div className="flex flex-col gap-3">
                      <FormField
                        control={form.control}
                        name="boxQuantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className='text-xs' htmlFor="boxQuantity">No. of Box</FormLabel>
                            <FormControl>
                              <Input
                                    placeholder="0"
                                    type='number'
                                    className='font-light text-xs'
                                    {...field}
                                  />
                            </FormControl>
                            <FormMessage className='text-xs font-light' />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <FormField
                      control={form.control}
                      name="partialQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-xs' htmlFor="partialQuantity">Partial Qty</FormLabel>
                          <FormControl>
                            <Input
                                  placeholder="0"
                                  type='number'
                                  className='font-light text-xs'
                                  {...field}
                                />
                          </FormControl>
                          <FormMessage className='text-xs font-light' />
                        </FormItem>
                      )}
                    />
                    </div>
                    <div className="flex flex-col gap-3">
                      <Label className="text-xs" htmlFor="totalQuantity">Total Quantity</Label>
                      <FormField
                        control={form.control}
                        name="totalQuantity"
                        render={({ field }) => (
                          <Input {...field} className="text-xs font-light" id="totalQuantity" type='number' placeholder="0" readOnly={true}/>
                        )}
                      />
                    </div>
                  </>
                )}
                {formType === 'remove-stock' && (
                  <div className="flex flex-col gap-3">
                    <FormField
                      control={form.control}
                      name="removeQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-xs' htmlFor="removeQuantity">Quantity to Remove</FormLabel>
                          <FormControl>
                            <Input
                                  placeholder="0"
                                  type='number'
                                  className='font-light text-xs'
                                  {...field}
                                />
                          </FormControl>
                          <FormMessage className='text-xs font-light' />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </div>
          </div>
          <DrawerFooter>
            <Button variant={itemType ?? 'default'} type="submit" onClick={() => form.handleSubmit(onSubmit)()}>
              {formType === 'add-stock' || formType === 'edit-variant' ? 'Save' : 'Remove'}
            </Button>
            <DrawerClose asChild ref={closeButton}>
              <Button variant="outline" type="reset">Discard</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </form>
      </Form>
    </Drawer>
  )
}