"use client"

import * as React from "react"
import { ColumnDef, Row, Table } from "@tanstack/react-table"
import { ChevronDown, ChevronUp, ShoppingCart } from "lucide-react"
import { ArrowDownUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"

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

// Sell action component for variants
const SellAction = ({ row, table }: { row: Row<POSProduct>, table: Table<POSProduct> }) => {
    const [qty, setQty] = React.useState<string>("")
    const [isLoading, setIsLoading] = React.useState(false)
    const product = row.original
    const { refetch } = table.options.meta as { refetch: () => void }

    const handleSell = async () => {
        const quantity = parseInt(qty)
        if (isNaN(quantity) || quantity <= 0) {
            toast.error("Please enter a valid quantity")
            return
        }

        if (quantity > product.stock) {
            toast.error("Insufficient stock available")
            return
        }

        setIsLoading(true)
        try {
            const response = await fetch('/api/pos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    variant_id: product.id,
                    selling_price: product.selling,
                    sold_qty: quantity
                })
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to record sale')
            }

            toast.success(`Sold ${quantity} unit(s) of ${product.product}`)
            setQty("")
            refetch()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to record sale')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex items-center gap-2">
            <Input
                type="number"
                min="1"
                max={product.stock}
                placeholder="Qty"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-16 h-8 text-xs"
                disabled={product.stock <= 0}
            />
            <Button
                size="sm"
                className="h-8 text-xs"
                onClick={handleSell}
                disabled={isLoading || product.stock <= 0 || !qty}
            >
                <ShoppingCart className="h-3 w-3 mr-1" />
                Sell
            </Button>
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
                    // Variant row - show sell action
                    <SellAction row={row} table={table} />
                )}
            </div>
        ),
    },
]
