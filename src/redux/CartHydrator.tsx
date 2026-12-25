'use client'

import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setCartData } from '@/redux/cartSlice'

export default function CartHydrator() {
    const dispatch = useDispatch()

    useEffect(() => {
        try {
            const saved = localStorage.getItem('snapcart_cart')
            if (saved) {
                const parsed = JSON.parse(saved)
                if (Array.isArray(parsed?.cartData)) {
                    dispatch(setCartData(parsed.cartData))
                }
            }
        } catch {}
    }, [dispatch])

    return null
}