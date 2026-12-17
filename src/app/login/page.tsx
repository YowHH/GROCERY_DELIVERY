/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import { EyeIcon, EyeOff, Leaf, Loader2, Lock, LogIn, Mail, User } from 'lucide-react'
import React, { useState } from 'react'
import {motion} from "motion/react"
import Image from 'next/image'
import googleImage from '@/assets/google.png'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { signIn, useSession } from 'next-auth/react'


const page = () => {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const session = useSession()
    console.log(session);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
                callbackUrl: "/",
            })

            if (res?.error) {
                console.log("Login error:", res.error)
                setLoading(false)
                return
            }

            router.replace("/")
            router.refresh()
            setLoading(false)
        } catch (error) {
            console.log(error)
            setLoading(false)
        }
    }

    return (
        <div className='flex flex-col items-center justify-center min-h-screen px-8 py-10 bg-white relative'>
            <motion.h1 initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} transition={{duration: 0.6}}
            className='text-4xl font-extrabold text-green-700'
            >
                Welcome Back
            </motion.h1>
            <p className='text-gray-600 mb-8 flex items-center'>
                Login to Snapcart. <Leaf className='w-5 h-5 text-green-400'/>
            </p>
            <motion.form onSubmit={handleLogin}
            initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.6}}
            className='flex flex-col gap-5 w-full max-w-sm'>
                <div className='relative'>
                    <Mail className='absolute left-3 top-3.5 w-5 h-5 text-gray-400'/>
                    <input type="text" placeholder='Enter your email' onChange={(e) => setEmail(e.target.value)} value={email}
                    className='w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none'
                    />
                </div>
                <div className='relative'>
                    <Lock className='absolute left-3 top-3.5 w-5 h-5 text-gray-400'/>
                    <input type={showPassword ? "text" : "password"} placeholder='Enter your password' onChange={(e) => setPassword(e.target.value)} value={password}
                    className='w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none'
                    />
                    {
                        showPassword ? 
                        <EyeOff className='absolute right-3 top-3.5 w-5 h-5 text-gray-500 cursor-pointer' onClick={() => setShowPassword(false)}/> 
                        : 
                        <EyeIcon className='absolute right-3 top-3.5 w-5 h-5 text-gray-500 cursor-pointer' onClick={() => setShowPassword(true)}/>
                    }
                </div>

                {
                    (()=>{

                        const formValidation = email !== "" && password !== ""

                        return <button disabled={!formValidation || loading}
                        className={`w-full font-semibold py-3 rounded-xl transition-all duration-200 shadow-md inline-flex items-center justify-center gap-2
                        ${formValidation ? "bg-green-600 hover:bg-green-700 text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"}`}>
                            {loading ? <Loader2 className='w-5 h-5 animate-spin'/> : "Login"}
                        </button>
                    })()
                }

                <div className='flex items-center gap-2 text-gray-400 text-sm mt-2'>
                    <span className='flex-1 h-px bg-gray-200'></span>
                    OR
                    <span className='flex-1 h-px bg-gray-200'></span>
                </div>
                <div onClick={()=>signIn("google", {callbackUrl:"/"})}
                className='w-full flex items-center justify-center gap-3 border border-gray-300 hover:bg-gray-500 py-3 rounded-xl text-gray-700 font-medium
                transition-all duration-200'>
                    <Image src={googleImage} width={20} height={20} alt='google'/>
                    Continue with Google
                </div>

            </motion.form>
            <p
                className='text-gray-600 text-sm flex items-center justify-center cursor-pointer'
                style={{ marginTop: '18px' }} onClick={() => router.push("/register")}
            >
                Don&lsquo;t have an account ?
                <LogIn className='w-4 h-4 text-gray-800 shrink-0' style={{ marginLeft: 6, marginRight: 6 }} />
                <span className='text-green-600'>Sign Up</span>
            </p>
        </div>
    )
}

export default page