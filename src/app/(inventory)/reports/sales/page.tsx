'use client'
import React, { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import Loader from '../../loading'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { TrendingUp, Package, DollarSign, ShoppingCart } from 'lucide-react'

type SalesReport = {
    sales: Array<{
        id: number
        variant_id: number
        selling_price: number
        sold_qty: number
        created_at: string
        product: string
        brand: string
        category: string
        supplier: string
        total: number
    }>
    summary: {
        total_transactions: number
        total_items_sold: number
        total_revenue: number
    }
    topProducts: Array<{
        product: string
        brand: string
        total_sold: number
        total_revenue: number
    }>
    salesByCategory: Array<{
        category: string
        transactions: number
        items_sold: number
        revenue: number
    }>
}

const formatted = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "PHP",
    }).format(amount)
}

const SalesReportPage = () => {
    const [data, setData] = useState<SalesReport | null>(null)
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const fetchData = async () => {
        setIsLoading(true)
        const params = new URLSearchParams()
        if (startDate) params.append('startDate', startDate)
        if (endDate) params.append('endDate', endDate)

        const res = await fetch(`/api/pos/reports?${params.toString()}`)
        const result = await res.json()
        setData(result)
        setIsLoading(false)
    }

    useEffect(() => {
        fetchData()
    }, [])

    if (!data && !isLoading) return <Loader />

    return (
        <>
            <div className="flex gap-4 items-center justify-between w-full max-w-screen mb-4">
                <PageTitle>Sales Report</PageTitle>
                <div className="flex items-center gap-2">
                    <Input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="text-xs w-auto"
                    />
                    <span className="text-xs text-muted-foreground">to</span>
                    <Input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="text-xs w-auto"
                    />
                    <Button size="sm" className="text-xs" onClick={fetchData} disabled={isLoading}>
                        {isLoading ? 'Loading...' : 'Filter'}
                    </Button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatted(data?.summary.total_revenue || 0)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Items Sold</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data?.summary.total_items_sold || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data?.summary.total_transactions || 0}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 mb-6">
                {/* Top Selling Products */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Top Selling Products
                        </CardTitle>
                        <CardDescription>Products with highest sales volume</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table className="text-xs">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Brand</TableHead>
                                    <TableHead className="text-right">Sold</TableHead>
                                    <TableHead className="text-right">Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data?.topProducts.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{item.product}</TableCell>
                                        <TableCell>{item.brand || 'N/A'}</TableCell>
                                        <TableCell className="text-right">{item.total_sold}</TableCell>
                                        <TableCell className="text-right">{formatted(item.total_revenue)}</TableCell>
                                    </TableRow>
                                ))}
                                {(!data?.topProducts || data.topProducts.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                                            No sales data available
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Sales by Category */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Sales by Category</CardTitle>
                        <CardDescription>Breakdown by product category</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table className="text-xs">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Category</TableHead>
                                    <TableHead className="text-right">Transactions</TableHead>
                                    <TableHead className="text-right">Items</TableHead>
                                    <TableHead className="text-right">Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data?.salesByCategory.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{item.category}</TableCell>
                                        <TableCell className="text-right">{item.transactions}</TableCell>
                                        <TableCell className="text-right">{item.items_sold}</TableCell>
                                        <TableCell className="text-right">{formatted(item.revenue)}</TableCell>
                                    </TableRow>
                                ))}
                                {(!data?.salesByCategory || data.salesByCategory.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                                            No sales data available
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Sales Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Recent Sales</CardTitle>
                    <CardDescription>All sales transactions</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table className="text-xs">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead>Brand</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="text-right">Qty</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data?.sales.map((sale) => (
                                <TableRow key={sale.id}>
                                    <TableCell>{new Date(sale.created_at).toLocaleDateString('en-PH', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}</TableCell>
                                    <TableCell className="font-medium">{sale.product}</TableCell>
                                    <TableCell>{sale.brand || 'N/A'}</TableCell>
                                    <TableCell>{sale.category}</TableCell>
                                    <TableCell className="text-right">{formatted(sale.selling_price)}</TableCell>
                                    <TableCell className="text-right">{sale.sold_qty}</TableCell>
                                    <TableCell className="text-right font-medium">{formatted(sale.total)}</TableCell>
                                </TableRow>
                            ))}
                            {(!data?.sales || data.sales.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                                        No sales transactions found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    )
}

export default SalesReportPage
