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

    return NextResponse.next()
})

export const config = {
    matcher: `/((?!api|_next/static|_next/image|favicon).*)`,
}