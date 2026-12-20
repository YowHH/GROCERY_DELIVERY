/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import NextAuth, { customFetch } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import connectDb from "./lib/db"
import User from "./models/user.model"
import bcrypt from "bcryptjs"
import { ProxyAgent, fetch as undiciFetch } from "undici"

const dispatcher = new ProxyAgent("http://127.0.0.1:7897")

function proxyFetch(
    ...args: Parameters<typeof fetch>
): ReturnType<typeof fetch> {
    return undiciFetch(args[0] as any, {
        ...(args[1] as any),
        dispatcher,
    }) as unknown as Promise<Response>
}

export const { handlers, signIn, signOut, auth } = NextAuth({
    trustHost: true,
    cookies: {
        pkceCodeVerifier: {
            name: "authjs.pkce.code_verifier",
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure: false, // 局域网 HTTP 必须 false
                maxAge: 60 * 15,
            },
        },
    },
    providers: [
        Credentials({
            credentials: {
                email: { label: "email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                await connectDb()
                const email = credentials.email as string
                const password = credentials.password as string

                const user = await User.findOne({ email }).select("+password")

                if (!user || !user.password) {
                    return null
                }

                const isMatch = await bcrypt.compare(password, user.password)
                if (!isMatch) {
                    return null
                }

                return {
                    id: user._id.toString(),
                    email: user.email,
                    name: user.name,
                    role: user.role,
                }
            },
        }),
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            [customFetch]: proxyFetch,
            authorization: {
                url: "https://accounts.google.com/o/oauth2/v2/auth",
                params: {
                    scope: "openid email profile",
                    prompt: "consent",
                    access_type: "offline",
                    response_type: "code",
                },
            },
            token: {
                url: "https://oauth2.googleapis.com/token",
            },
            userinfo: {
                url: "https://openidconnect.googleapis.com/v1/userinfo",
            },
        }),
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === "google") {
                await connectDb()
                let dbUser = await User.findOne({ email: user.email })
                if (!dbUser) {
                    dbUser = await User.create({
                        name: user.name,
                        email: user.email,
                        image: user.image,
                        role: "user",
                    })
                }
                user.id = dbUser._id.toString()
                Object.assign(user, { role: dbUser.role })
            }
            return true
        },
        jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id
                token.name = user.name
                token.email = user.email
                token.role = (user as { role?: string }).role
            }
            if (trigger === "update" && session?.role) {
                token.role = session.role
            }
            return token
        },
        session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string
                session.user.name = token.name as string
                session.user.email = token.email as string
                ;(session.user as typeof session.user & { role?: string }).role =
                    token.role as string
            }
            return session
        },
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    session: {
        strategy: "jwt",
        maxAge: 10 * 24 * 60 * 60 * 1000,
    },
    secret: process.env.AUTH_SECRET,
})