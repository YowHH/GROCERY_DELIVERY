import connectDb from "@/lib/db"
import Order from "@/models/order.model"
import User from "@/models/user.model"
import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
    try {
        await connectDb()

        const { userId, items, paymentMethod, totalAmount, address } = await req.json()

        if (!userId || !items || !Array.isArray(items) || items.length === 0 || !paymentMethod || !totalAmount || !address) {
            return NextResponse.json(
                { message: "please send all credentials" },
                { status: 400 }
            )
        }

        const user = await User.findById(userId)
        if (!user) {
            return NextResponse.json(
                { message: "User not found!" },
                { status: 400 }
            )
        }

        const newOrder = await Order.create({
            user: userId,
            items,
            paymentMethod,
            totalAmount,
            address,
            isPaid: false
        })

        if (paymentMethod === "cod") {
            return NextResponse.json(
                {
                    message: "Order placed successfully",
                    order: newOrder,
                    url: null
                },
                { status: 200 }
            )
        }

        const origin =
            process.env.NEXT_BASE_URL ||
            req.headers.get("origin") ||
            "http://localhost:3000"

        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            allowed_payment_method_types: ["card"],
            success_url: `${origin}/user/order-success?orderId=${newOrder._id}`,
            cancel_url: `${origin}/user/order-cancel`,
            line_items: [
                {
                    price_data: {
                        currency: "cny",
                        product_data: {
                            name: "SnapCart Order Payment"
                        },
                        unit_amount: Math.round(Number(totalAmount) * 100)
                    },
                    quantity: 1
                }
            ],
            metadata: {
                orderId: newOrder._id.toString()
            }
        })

        return NextResponse.json(
            {
                url: session.url
            },
            { status: 200 }
        )
    } catch (error) {
        console.error("CREATE_ORDER_ERROR:", error)
        return NextResponse.json(
            {
                message: "create order error",
                error: error instanceof Error ? error.message : String(error)
            },
            { status: 500 }
        )
    }
}