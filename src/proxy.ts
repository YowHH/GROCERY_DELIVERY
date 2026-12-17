import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl

    const publicRoutes = ["/login", "/register", "/api/auth", "/favicon.ico", "/_next"]
    if (publicRoutes.some((path) => pathname.startsWith(path))) {
        return NextResponse.next()
    }

    const token = await getToken({
        req,
        secret: process.env.AUTH_SECRET,
        secureCookie: req.nextUrl.protocol === "https:",
    })

    if (!token) {
        const loginURL = req.nextUrl.clone()
        loginURL.pathname = "/login"
        loginURL.searchParams.set(
            "callbackUrl",
            req.nextUrl.pathname + req.nextUrl.search
        )
        return NextResponse.redirect(loginURL)
    }

    return NextResponse.next()
}

export const config = {
    matcher: `/((?!api|_next/static|_next/image|favicon).*)`,
}