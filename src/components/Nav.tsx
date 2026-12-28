/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { Boxes, ClipboardCheck, LogOut, Menu, Package, PlusCircle, Search, ShoppingCartIcon, User, X } from 'lucide-react'
import mongoose from 'mongoose'
import { AnimatePresence, motion } from 'motion/react'
import { signOut } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'

interface IUser {
    _id?: mongoose.Types.ObjectId,
    name: string,
    email: string,
    password?: string,
    mobile?: string,
    role: "user" | "deliveryBoy" | "admin",
    image?: string
}

const Nav = ({ user }: { user: IUser }) => {

    const [open, setOpen] = useState(false)
    const profileDropDown = useRef<HTMLDivElement>(null)
    const sideBarRef = useRef<HTMLDivElement>(null)
    const [searchBarOpen, setSearchBarOpen] = useState(false)
    const router = useRouter()
    const [menuOpen, setMenuOpen] = useState(false)
    const [avatarError, setAvatarError] = useState(false)

    const { cartData = [] } = useSelector((state: RootState) => state.cart)
    const totalQuantity = cartData.reduce(
        (sum, item) => sum + (item.quantity || 0),
        0
    )

    const avatarSrc = user.email
        ? `https://www.gravatar.com/avatar/${encodeURIComponent(user.email.trim().toLowerCase())}?d=identicon&s=200`
        : ""

    useEffect(() => {
        setAvatarError(false)
    }, [avatarSrc])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node
            if (profileDropDown.current && !profileDropDown.current.contains(target)) {
                setOpen(false)
            }
            if (
                menuOpen &&
                sideBarRef.current &&
                !sideBarRef.current.contains(target)
            ) {
                setMenuOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [menuOpen])

    const sideBar = menuOpen ? createPortal(
        <AnimatePresence>
            <motion.div
                ref={sideBarRef}
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ x: -100 }}
                transition={{ type: "spring", stiffness: 100, damping: 10 }}
                className='fixed top-0 left-0 h-dvh w-[75%] sm:w-[60%] z-9999 bg-linear-to-b from-green-800/90 via-green-700/80 to-green-900/90 backdrop-blur-xl border-r border-green-400/20 shadow-[0_0_50px_10px_rgba(0,255,100,0.3)] flex flex-col p-6 text-white'
            >
                <div className='flex justify-between items-center mb-2'>
                    <h1 className='font-extrabold text-2xl tracking-wide text-white/90'>Admin Panel</h1>
                    <button className='text-white/80 hover:text-red-400 text-2xl font-bold transition'
                        onClick={() => setMenuOpen(false)}>
                        <X />
                    </button>
                </div>
                <div className='flex items-center gap-3 p-3 mt-3 rounded-xl bg-white/10 hover:bg-white/15 transition-all shadow-inner'>
                    <div className='relative w-12 h-12 rounded-full overflow-hidden border-2 bg-green-400/60 shadow-lg flex items-center justify-center'>
                        {avatarSrc && !avatarError ? (
                            <Image
                                src={avatarSrc}
                                alt='user'
                                width={48}
                                height={48}
                                unoptimized
                                className='object-cover rounded-full w-12 h-12'
                                onError={() => setAvatarError(true)}
                            />
                        ) : (
                            <User className='w-6 h-6 text-green-900' />
                        )}
                    </div>
                    <div>
                        <h2 className='text-lg font-semibold text-white'>{user.name}</h2>
                        <p className='text-xs text-green-200 capitalize tracking-wide'>{user.role}</p>
                    </div>
                </div>
                <div className='flex flex-col gap-3 font-medium mt-6'>
                    <Link href={"/admin/add-grocery"}
                        className='flex items-center gap-2 bg-white/10 font-semibold px-4 py-2 rounded-full hover:bg-white/20 transition-all'>
                        <PlusCircle className='w-5 h-5' />Add Grocery
                    </Link>
                    <Link href={""}
                        className='flex items-center gap-2 bg-white/10 font-semibold px-4 py-2 rounded-full hover:bg-white/20 transition-all'>
                        <Boxes className='w-5 h-5' />View Grocery
                    </Link>
                    <Link href={""}
                        className='flex items-center gap-2 bg-white/10 font-semibold px-4 py-2 rounded-full hover:bg-white/20 transition-all'>
                        <ClipboardCheck className='w-5 h-5' />Manage Orders
                    </Link>
                </div>
                <div className='my-5 border-t border-white/20'></div>
                <div className='flex items-center gap-3 text-red-300 font-semibold mt-auto hover:bg-red-500/20 p-3 rounded-lg transition-all'
                    onClick={async () => await signOut({ callbackUrl: "/" })}>
                    <LogOut className='w-5 h-5 text-red-300' /> Logout
                </div>
            </motion.div>
        </AnimatePresence>,
        document.body
    ) : null

    return (
        <div className='w-[95%] fixed top-4 left-1/2 -translate-x-1/2 bg-linear-to-r from-green-500 to-green-700 rounded-2xl shadow-lg shadow-black/30 flex justify-between
        items-center h-20 px-4 md:px-8 z-50'>
            <Link href={"/"}
                className='text-white font-extrabold text-2xl sm:text-3xl tracking-wide hover:scale-105 transition-transform'>
                SnapCart
            </Link>

            {user.role === "user" &&
                <form className='hidden md:flex items-center bg-white rounded-full px-4 py-2 w-1/2 max-w-lg shadow-md'>
                    <Search className='text-gray-500 w-5 h-5 mr-2' />
                    <input type="text" placeholder='Search groceries...'
                        className='w-full text-gray-700 placeholder-gray-400 outline-none' />
                </form>
            }

            <div className='flex items-center gap-3 md:gap-6 relative'>

                {user.role === "user" &&
                    <>
                        <div className='bg-white rounded-full w-11 h-11 flex items-center justify-center shadow-md hover:scale-105 transition md:hidden'
                            onClick={() => setSearchBarOpen(prev => !prev)}>
                            <Search className='text-green-600 w-6 h-6' />
                        </div>

                        <Link href={"/user/cart"} className='relative bg-white rounded-full w-11 h-11 flex items-center justify-center shadow-md hover:scale-105 transition'>
                            <ShoppingCartIcon className='text-green-600 w-6 h-6' />
                            <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-semibold shadow'>
                                {totalQuantity}
                            </span>
                        </Link>
                    </>
                }

                {user.role === "admin" &&
                    <>
                        <div className='hidden md:flex items-center gap-4'>
                            <Link href={"/admin/add-grocery"}
                                className='flex items-center gap-2 bg-white text-green-700 font-semibold px-4 py-2 rounded-full hover:bg-green-100 transition-all'>
                                <PlusCircle className='w-5 h-5' />Add Grocery
                            </Link>
                            <Link href={""}
                                className='flex items-center gap-2 bg-white text-green-700 font-semibold px-4 py-2 rounded-full hover:bg-green-100 transition-all'>
                                <Boxes className='w-5 h-5' />View Grocery
                            </Link>
                            <Link href={""}
                                className='flex items-center gap-2 bg-white text-green-700 font-semibold px-4 py-2 rounded-full hover:bg-green-100 transition-all'>
                                <ClipboardCheck className='w-5 h-5' />Manage Orders
                            </Link>
                        </div>
                        <div className='md:hidden bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-md'
                            onClick={() => setMenuOpen(prev => !prev)}>
                            <Menu className='text-green-600 w-6 h-6' />
                        </div>
                    </>
                }

                <div className='relative' ref={profileDropDown}>
                    <div
                        className='bg-white rounded-full w-11 h-11 flex items-center justify-center overflow-hidden shadow-md hover:scale-105 transition-transform relative'
                        onClick={() => setOpen(prev => !prev)}
                    >
                        {avatarSrc && !avatarError ? (
                            <Image
                                src={avatarSrc}
                                alt='user'
                                width={44}
                                height={44}
                                unoptimized
                                className='object-cover rounded-full w-11 h-11'
                                onError={() => setAvatarError(true)}
                            />
                        ) : (
                            <User className='w-6 h-6 text-green-600' />
                        )}
                    </div>

                    <AnimatePresence>
                        {open && (
                            <motion.div
                                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.6 }}
                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                className='absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-[999]'
                            >
                                <div className='flex items-center gap-3 px-3 py-2 border-b border-gray-100'>
                                    <div className='w-10 h-10 relative rounded-full bg-green-100 flex items-center justify-center overflow-hidden'>
                                        {avatarSrc && !avatarError ? (
                                            <Image
                                                src={avatarSrc}
                                                alt='user'
                                                width={40}
                                                height={40}
                                                unoptimized
                                                className='object-cover rounded-full w-10 h-10'
                                                onError={() => setAvatarError(true)}
                                            />
                                        ) : (
                                            <User className='w-5 h-5 text-green-600' />
                                        )}
                                    </div>
                                    <div>
                                        <div className='text-gray-800 font-semibold'>{user.name}</div>
                                        <div className='text-xs text-gray-500 capitalize'>{user.role}</div>
                                    </div>
                                </div>

                                {user.role === "user" &&
                                    <Link href={""} className='flex items-center gap-2 px-3 py-2 hover:bg-green-50 rounded-lg text-gray-700 font-medium'
                                        onClick={() => setOpen(false)}>
                                        <Package className='w-5 h-5 text-green-600' /> My Orders
                                    </Link>
                                }

                                <button className='flex items-center gap-2 w-full text-left px-3 py-3 hover:bg-red-50 rounded-lg text-gray-700 font-medium'
                                    onClick={async () => {
                                        setOpen(false)
                                        await signOut({ redirect: false })
                                        router.replace("/")
                                        router.refresh()
                                    }}>
                                    <LogOut className='w-5 h-5 text-red-600' /> Log Out
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div>
                    <AnimatePresence>
                        {searchBarOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.6 }}
                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                className='fixed top-24 left-1/2 -translate-x-1/2 w-[90%] bg-white rounded-full shadow-lg z-40 flex items-center px-4 py-2 md:hidden'
                            >
                                <Search className='text-gray-500 w-5 h-5 mr-2' />
                                <form className='grow'>
                                    <input type='text' className='w-full outline-none text-gray-700' placeholder='Search Groceries...' />
                                </form>
                                <button onClick={() => setSearchBarOpen(false)}>
                                    <X className='text-gray-500 w-5 h-5' />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            {sideBar}
        </div>
    )
}

export default Nav