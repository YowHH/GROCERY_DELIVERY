import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
    const { pathname } = req.nextUrl
    const publicRoutes = ["/login", "/register", "/api/auth", "/favicon.ico", "/_next"]

    if (publicRoutes.some((path) => pathname.startsWith(path))) {
        return NextResponse.next()
    }

    if (!req.auth) {
        const loginURL = req.nextUrl.clone()
        loginURL.pathname = "/login"
        loginURL.searchParams.set(
            "callbackUrl",
            req.nextUrl.pathname + req.nextUrl.search
        )
        return NextResponse.redirect(loginURL)
    }

    const role = (req.auth.user as { role?: string })?.role

    if (pathname.startsWith("/user") && role !== "user") {
        return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    if (pathname.startsWith("/delivery") && role !== "deliveryBoy") {
        return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    if (pathname.startsWith("/admin") && role !== "admin") {
        return NextResponse.redirect(new URL("/unauthorized", req.url))
    }

    return NextResponse.next()
})

export const config = {
    matcher: `/((?!api|_next/static|_next/image|favicon).*)`,
}