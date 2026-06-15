'use client'
import React, { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import Loader from '../loading'
import { POSProduct, columns } from './columns'
import { DataTable } from './data-table'

export interface CartItem {
    variantId: number
    productName: string
    selling: number
    quantity: number
    stock: number
    stockType?: 'counted' | 'uncounted' | 'measured'
    unitOfMeasure?: string
}

const POSPage = () => {
    const [products, setProducts] = useState<POSProduct[] | null>(null)
    const [cart, setCart] = useState<CartItem[]>([])

    const fetchData = async () => {
        const res = await fetch('/api/pos')
        const data = await res.json()
        setProducts(data)
    }

    useEffect(() => {
        fetchData()
    }, [])

    const addToCart = (item: CartItem) => {
        setCart(prev => {
            const existing = prev.find(i => i.variantId === item.variantId)
            if (existing) {
                // Update quantity if already in cart
                return prev.map(i =>
                    i.variantId === item.variantId
                        ? { ...i, quantity: i.quantity + item.quantity }
                        : i
                )
            }
            return [...prev, item]
        })
    }

    const updateCartQuantity = (variantId: number, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(variantId)
            return
        }
        setCart(prev => prev.map(i =>
            i.variantId === variantId ? { ...i, quantity } : i
        ))
    }

    const removeFromCart = (variantId: number) => {
        setCart(prev => prev.filter(i => i.variantId !== variantId))
    }

    const clearCart = () => {
        setCart([])
    }

    if (!products) return <Loader />

    return (
        <>
            <div className="flex gap-4 items-center justify-between w-full max-w-screen">
                <PageTitle>Point of Sale</PageTitle>
            </div>
            <div className="container w-full">
                <DataTable
                    columns={columns}
                    data={products}
                    refetch={fetchData}
                    cart={cart}
                    addToCart={addToCart}
                    updateCartQuantity={updateCartQuantity}
                    removeFromCart={removeFromCart}
                    clearCart={clearCart}
                />
            </div>
        </>
    )
}

export default POSPage
