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
    cartData: IGrocery[],
    subTotal: number,
    deliveryFee: number,
    finalTotal: number
}

const initialState: ICartSlice = {
    cartData: [],
    subTotal: 0,
    deliveryFee: 20,
    finalTotal: 20
}

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<IGrocery>) => {
            state.cartData.push(action.payload)
            cartSlice.caseReducers.calculateTotals(state)
        },
        increaseQuantity: (state, action: PayloadAction<mongoose.Types.ObjectId | string>) => {
            const item = state.cartData.find(
                i => i._id?.toString() === action.payload?.toString()
            )
            if (item) item.quantity += 1
            cartSlice.caseReducers.calculateTotals(state)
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
            cartSlice.caseReducers.calculateTotals(state)
        },
        setCartData: (state, action: PayloadAction<IGrocery[]>) => {
            state.cartData = action.payload
            cartSlice.caseReducers.calculateTotals(state)
        },
        removeFromCart: (state, action: PayloadAction<mongoose.Types.ObjectId | string>) => {
            state.cartData = state.cartData.filter(
                i => i._id?.toString() !== action.payload?.toString()
            )
            cartSlice.caseReducers.calculateTotals(state)
        },
        calculateTotals: (state) => {
            const rawSubTotal = state.cartData.reduce(
                (sum, item) => sum + Number(item.price) * item.quantity,
                0
            )

            state.subTotal = Math.round(rawSubTotal * 100) / 100
            state.deliveryFee = state.subTotal > 80 ? 0 : 20
            state.finalTotal = Math.round((state.subTotal + state.deliveryFee) * 100) / 100
        }
    }
})

export const {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    setCartData,
    removeFromCart,
    calculateTotals
} = cartSlice.actions

export default cartSlice.reducer