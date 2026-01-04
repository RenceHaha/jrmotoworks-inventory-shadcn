"use client"

import * as React from "react"
import { ColumnDef, Row, Table } from "@tanstack/react-table"
import { ChevronDown, ChevronUp, Plus } from "lucide-react"
import { ArrowDownUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { CartItem } from "./page"

export type POSProduct = {
    id: number
    product: string
    model: string
    category: string
    brand: string
    supplier: string
    selling: number
    stock: number
    qtyPerBox: number
    subRows?: POSProduct[]
}

const formatted = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "PHP",
    }).format(amount)
}

const button = ({ title, onClick, className }: {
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

// Add to Cart action component for variants
const AddToCartAction = ({ row, table }: { row: Row<POSProduct>, table: Table<POSProduct> }) => {
    const [qty, setQty] = React.useState<string>("1")
    const product = row.original
    const { addToCart, cart } = table.options.meta as {
        addToCart: (item: CartItem) => void;
        cart: CartItem[];
        refetch: () => void;
    }

    // Get current cart quantity for this item
    const cartItem = cart.find(i => i.variantId === product.id)
    const cartQty = cartItem?.quantity || 0
    const availableStock = product.stock - cartQty

    const handleAddToCart = () => {
        const quantity = parseInt(qty)
        if (isNaN(quantity) || quantity <= 0) {
            toast.error("Please enter a valid quantity")
            return
        }

        if (quantity > availableStock) {
            toast.error(`Only ${availableStock} available (${cartQty} already in cart)`)
            return
        }

        addToCart({
            variantId: product.id,
            productName: product.product,
            selling: product.selling,
            quantity: quantity,
            stock: product.stock
        })

        toast.success(`Added ${quantity}x ${product.product} to cart`)
        setQty("1")
    }

    return (
        <div className="flex items-center gap-2">
            <Input
                type="number"
                min="1"
                max={availableStock}
                placeholder="Qty"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-16 h-8 text-xs"
                disabled={availableStock <= 0}
            />
            <Button
                size="sm"
                className="h-8 text-xs"
                onClick={handleAddToCart}
                disabled={availableStock <= 0 || !qty}
            >
                <Plus className="h-3 w-3 mr-1" />
                Add
            </Button>
            {cartQty > 0 && (
                <span className="text-xs text-muted-foreground">
                    ({cartQty} in cart)
                </span>
            )}
        </div>
    )
}

export const columns: ColumnDef<POSProduct>[] = [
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
        accessorKey: "category",
        header: 'Category',
    },
    {
        accessorKey: "supplier",
        header: 'Supplier',
    },
    {
        accessorKey: "selling",
        header: ({ column }) => {
            return button({
                title: 'Price',
                className: 'justify-end',
                onClick: () => {
                    column.toggleSorting(column.getIsSorted() === "asc")
                }
            })
        },
        cell: ({ row }) => {
            const subRows = row.original.subRows
            if (row.getCanExpand()) {
                if (subRows && subRows.length > 0) {
                    const values = subRows.map(r => r.selling as number)
                    const min = Math.min(...values)
                    const max = Math.max(...values)
                    return <div className="text-right">{min === max ? formatted(min) : `${formatted(min)} - ${formatted(max)}`}</div>
                }
                return <div className="text-right">N/A</div>
            }
            const amount = parseFloat(row.getValue("selling") ?? 0)
            return <div className="text-right font-medium">{formatted(amount)}</div>
        },
    },
    {
        accessorKey: "stock",
        header: ({ column }) => {
            return button({
                title: 'Stock',
                className: 'justify-end',
                onClick: () => {
                    column.toggleSorting(column.getIsSorted() === "asc")
                }
            })
        },
        cell: ({ row }) => {
            const subRows = row.original.subRows
            if (row.depth === 0 && subRows && subRows.length > 0) {
                const totalStock = subRows.reduce((acc, r) => acc + Number(r.stock), 0)
                return <div className="text-right">{totalStock}</div>
            }
            const stock = row.getValue("stock") as number
            return (
                <div className={`text-right font-medium ${stock <= 0 ? 'text-red-500' : stock <= 5 ? 'text-orange-500' : ''}`}>
                    {stock}
                </div>
            )
        }
    },
    {
        id: "actions",
        header: () => <div className="text-center">Actions</div>,
        cell: ({ row, table }) => (
            <div className="flex items-center gap-2 justify-end">
                {row.original.subRows ? (
                    // Parent row - just show expand button
                    row.getCanExpand() ? (
                        <button
                            {...{
                                onClick: row.getToggleExpandedHandler(),
                                style: { cursor: 'pointer' },
                            }}
                        >
                            {row.getIsExpanded() ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                    ) : null
                ) : (
                    // Variant row - show add to cart action
                    <AddToCartAction row={row} table={table} />
                )}
            </div>
        ),
    },
]
