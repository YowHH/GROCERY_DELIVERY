import { configureStore } from '@reduxjs/toolkit'
import cartReducer from '@/redux/cartSlice'
import userSlice from './userSlice'

export const store = configureStore({
    reducer: {
        cart: cartReducer,
        user: userSlice
    },
})

store.subscribe(() => {
    if (typeof window === 'undefined') return
    try {
        localStorage.setItem(
            'snapcart_cart',
            JSON.stringify(store.getState().cart)
        )
    } catch {}
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch