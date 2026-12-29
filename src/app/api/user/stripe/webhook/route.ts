import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import connectDb from "@/lib/db"
import Order from "@/models/order.model"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
    const sig = req.headers.get("stripe-signature")

    if (!sig) {
        return NextResponse.json(
            { message: "Missing stripe-signature" },
            { status: 400 }
        )
    }

    let rawBody: string

    try {
        rawBody = await req.text()
    } catch {
        return NextResponse.json(
            { message: "Unable to read body" },
            { status: 400 }
        )
    }

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(
            rawBody,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!
        )
    } catch (error) {
        console.error("WEBHOOK_SIGNATURE_ERROR:", error)
        return NextResponse.json(
            { message: "Signature verification failed" },
            { status: 400 }
        )
    }

    try {
        await connectDb()

        if (event.type === "checkout.session.completed") {
            const session = event.data.object as Stripe.Checkout.Session
            const orderId = session.metadata?.orderId

            if (orderId) {
                await Order.findByIdAndUpdate(orderId, {
                    isPaid: true
                })
            }
        }

        return NextResponse.json({ received: true }, { status: 200 })
    } catch (error) {
        console.error("WEBHOOK_HANDLER_ERROR:", error)
        return NextResponse.json(
            { message: "Webhook handler failed" },
            { status: 500 }
        )
    }
}