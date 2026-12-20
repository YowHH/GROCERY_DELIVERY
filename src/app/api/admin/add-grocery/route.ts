/* eslint-disable @typescript-eslint/no-unused-vars */
import { auth } from "@/auth";
import uploadOnCloudianry from "@/lib/cloudinary";
import connectDb from "@/lib/db";
import Grocery from "@/models/grocery.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDb()
        const session = await auth()
        if ((session?.user as unknown as { role?: string })?.role !== "admin"){
            return NextResponse.json(
                {message: "You are not admin"},
                {status: 400}
            )
        }
        const formData = await req.formData()
        const name = formData.get("name") as string
        const category = formData.get("category") as string
        const unit = formData.get("unit") as string
        const price = formData.get("price") as string
        const file = formData.get("image") as Blob | null
        let imageUrl
        if(file){
            imageUrl = await uploadOnCloudianry(file)
        }
        const grocery = await Grocery.create({
            name, price, category, unit, image: imageUrl
        }) 
        return NextResponse.json(
            grocery,
            {status: 200}
        ) 
    } catch (error) {
        console.error("ADD_GROCERY_ERROR:", {
        message: error?.message,
        http_code: error?.http_code,
        name: error?.name,
        response: error?.response?.data,
        error,
    })

    return NextResponse.json(
        {
            message: "add grocery error",
            error: error?.message || "unknown",
            http_code: error?.http_code,
            name: error?.name,
            response: error?.response?.data,
        },
        { status: 500 }
    )
    }
}