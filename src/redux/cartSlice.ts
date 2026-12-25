import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import mongoose from "mongoose"

export interface IGrocery {
    _id: mongoose.Types.ObjectId,
    name: string,
    category: string,
    price: string,
    unit: string,
    quantity: number,
    image: string,
    createdAt?: Date,
    updatedAt?: Date
}

interface ICartSlice {
    cartData: IGrocery[]
}

const initialState: ICartSlice = {
    cartData: []
}

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<IGrocery>) => {
            state.cartData.push(action.payload)
        },
        increaseQuantity: (state, action: PayloadAction<mongoose.Types.ObjectId | string>) => {
            const item = state.cartData.find(
                i => i._id?.toString() === action.payload?.toString()
            )
            if (item) item.quantity += 1
        },
        decreaseQuantity: (state, action: PayloadAction<mongoose.Types.ObjectId | string>) => {
            const item = state.cartData.find(
                i => i._id?.toString() === action.payload?.toString()
            )
            if (item) {
                if (item.quantity > 1) item.quantity -= 1
                else state.cartData = state.cartData.filter(
                    i => i._id?.toString() !== action.payload?.toString()
                )
            }
        },
        setCartData: (state, action: PayloadAction<IGrocery[]>) => {
            state.cartData = action.payload
        },
        removeFromCart: (state, action: PayloadAction<mongoose.Types.ObjectId | string>) => {
            state.cartData = state.cartData.filter(
                i => i._id?.toString() !== action.payload?.toString()
            )
        },
    }
})

export const { addToCart, increaseQuantity, decreaseQuantity, setCartData, removeFromCart } = cartSlice.actions
export default cartSlice.reducer