"use client"
import * as React from "react"
import { POSProduct } from "./columns"
import { CartItem } from "./page"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, Trash2, Minus, Plus, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { getUnitSymbol } from "@/lib/stock-types"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTablePagination } from '@/components/custom/tables/data-table-pagination'
import { DataTableViewOptions } from "@/components/custom/tables/data-table-view-options"
import {
    ColumnDef,
    SortingState,
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    ColumnFiltersState,
    getFilteredRowModel,
    VisibilityState,
    getExpandedRowModel,
    ExpandedState,
} from "@tanstack/react-table"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

interface DataTableProps {
    columns: ColumnDef<POSProduct>[]
    data: POSProduct[]
    refetch: () => void
    cart: CartItem[]
    addToCart: (item: CartItem) => void
    updateCartQuantity: (variantId: number, quantity: number) => void
    removeFromCart: (variantId: number) => void
    clearCart: () => void
}

const formatted = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "PHP",
    }).format(amount)
}

export function DataTable({
    columns,
    data,
    refetch,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
}: DataTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [expanded, setExpanded] = React.useState<ExpandedState>({})
    const [isCheckingOut, setIsCheckingOut] = React.useState(false)

    const table = useReactTable({
        data,
        columns,
        getSubRows: (row: POSProduct) => row.subRows,
        meta: {
            refetch,
            addToCart,
            cart
        },
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        getExpandedRowModel: getExpandedRowModel(),
        onExpandedChange: setExpanded,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            expanded,
        },
    })

    const [category, setCategory] = React.useState("All")

    // Calculate totals
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0)
    const totalAmount = cart.reduce((acc, item) => acc + (item.selling * item.quantity), 0)

    const handleCheckout = async () => {
        if (cart.length === 0) {
            toast.error("Cart is empty")
            return
        }

        setIsCheckingOut(true)
        try {
            const response = await fetch('/api/pos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        variant_id: item.variantId,
                        selling_price: item.selling,
                        sold_qty: item.quantity,
                        product_name: item.productName
                    }))
                })
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to complete checkout')
            }

            toast.success(`Checkout complete! ${totalItems} items - ${formatted(totalAmount)}`)
            clearCart()
            refetch()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to complete checkout')
        } finally {
            setIsCheckingOut(false)
        }
    }

    return (
        <div className="flex gap-6">
            {/* Products Table */}
            <div className="flex-1">
                <div className="flex items-center py-4 w-full">
                    <Input
                        placeholder="Search product..."
                        value={(table.getColumn("product")?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            table.getColumn("product")?.setFilterValue(event.target.value)
                        }
                        className="max-w-sm text-xs"
                    />
                    <div className="flex items-center ml-auto gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size='sm' className="text-xs">{category}</Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56">
                                <DropdownMenuLabel>Category</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuRadioGroup value={category} onValueChange={(category: string) => {
                                    setCategory(category)
                                    if (category === "All") {
                                        table.getColumn("category")?.setFilterValue(undefined)
                                    } else {
                                        table.getColumn("category")?.setFilterValue(category)
                                    }
                                }}>
                                    <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem value="Oils">Oils</DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem value="Parts">Parts</DropdownMenuRadioItem>
                                </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <DataTableViewOptions table={table} />
                    </div>
                </div>
                <div className="rounded-md border mb-2">
                    <Table className="text-xs">
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <TableHead key={header.id}>
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        )
                                    })}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow
                                        key={row.id}
                                        className={`${!row.getCanExpand() ? 'bg-[#f7f9fb]' : ''} ${row.getCanExpand() ? 'cursor-pointer hover:bg-muted/50' : ''}`}
                                        data-state={row.getIsSelected() && "selected"}
                                        onClick={() => {
                                            if (row.getCanExpand()) {
                                                row.toggleExpanded()
                                            }
                                        }}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length} className="h-24 text-center">
                                        No results.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <DataTablePagination table={table} />
            </div>

            {/* Cart Panel */}
            <Card className="w-80 h-fit sticky top-4">
                <CardHeader className="pb">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <ShoppingCart className="h-5 w-5" />
                        Cart
                        {totalItems > 0 && (
                            <span className="ml-auto bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                                {totalItems}
                            </span>
                        )}
                    </CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="pt-1 max-h-[400px] overflow-y-auto">
                    {cart.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-20" />
                            <p className="text-sm">Cart is empty</p>
                            <p className="text-xs">Add items to get started</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {cart.map((item) => {
                                const isMeasured = item.stockType === 'measured'
                                const unitSymbol = item.unitOfMeasure ? getUnitSymbol(item.unitOfMeasure) : 'pcs'
                                const incrementStep = isMeasured ? 0.1 : 1

                                return (
                                    <div key={item.variantId} className="flex-col items-start py-2 px-4 rounded-lg bg-muted/50">
                                        <div className="flex items-start gap-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">{item.productName}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {formatted(item.selling)}{isMeasured ? ` per ${unitSymbol}` : ' each'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-medium">
                                                    {formatted(item.selling * item.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 justify-end mt-3">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={() => {
                                                    const newQty = Math.max(0, item.quantity - incrementStep)
                                                    updateCartQuantity(item.variantId, isMeasured ? Math.round(newQty * 100) / 100 : newQty)
                                                }}
                                            >
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <Input
                                                type="number"
                                                value={isMeasured ? item.quantity.toFixed(2) : item.quantity}
                                                step={isMeasured ? "0.01" : "1"}
                                                onChange={(e) => {
                                                    const val = isMeasured ? parseFloat(e.target.value) : parseInt(e.target.value)
                                                    if (!isNaN(val) && val >= 0 && val <= item.stock) {
                                                        updateCartQuantity(item.variantId, val)
                                                    }
                                                }}
                                                className="w-14 h-6 text-xs text-center"
                                                min={isMeasured ? 0.01 : 1}
                                                max={item.stock}
                                            />
                                            {isMeasured && (
                                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] px-1 h-5">
                                                    {unitSymbol}
                                                </Badge>
                                            )}
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={() => {
                                                    if (item.quantity < item.stock) {
                                                        const newQty = item.quantity + incrementStep
                                                        updateCartQuantity(item.variantId, isMeasured ? Math.round(newQty * 100) / 100 : newQty)
                                                    }
                                                }}
                                                disabled={item.quantity >= item.stock}
                                            >
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 text-destructive hover:text-destructive"
                                                onClick={() => removeFromCart(item.variantId)}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                </CardContent>
                {cart.length > 0 && (
                    <>
                        <Separator />
                        <CardFooter className="flex flex-col gap-3 pt-4">
                            <div className="flex justify-between w-full text-sm">
                                <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
                                <span className="font-semibold">{formatted(totalAmount)}</span>
                            </div>
                            <div className="flex gap-2 w-full">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={clearCart}
                                    disabled={isCheckingOut}
                                >
                                    Clear
                                </Button>
                                <Button
                                    size="sm"
                                    className="flex-1"
                                    onClick={handleCheckout}
                                    disabled={isCheckingOut}
                                >
                                    {isCheckingOut ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="h-4 w-4 mr-2" />
                                            Checkout
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardFooter>
                    </>
                )}
            </Card>
        </div >
    )
}