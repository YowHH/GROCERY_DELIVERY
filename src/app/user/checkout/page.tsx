/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import { RootState } from '@/redux/store'
import { ArrowLeft, Building, CreditCard, CreditCardIcon, Home, Loader2, LocateFixed, MapPin, Navigation, Phone, Truck, User } from 'lucide-react'
import { motion } from 'motion/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import dynamic from 'next/dynamic'
import axios from 'axios'


const MapView = dynamic(() => import('@/components/MapView'), {
    ssr: false,
    loading: () => (
        <div className='w-full h-87.5 md:h-112.5 rounded-2xl bg-gray-100 animate-pulse' />
    )
})

const CheckoutPage = () => {
    const router = useRouter()
    const { userData } = useSelector((state: RootState) => state.user)
    const { subTotal, deliveryFee, finalTotal, cartData } = useSelector((state: RootState) => state.cart)
    const [mounted, setMounted] = useState(false)
    const [address, setAddress] = useState({
        fullName: "",
        mobile: "",
        city: "",
        province: "",
        pincode: "",
        fullAddress: ""
    })
    const [searchLoading, setSearchLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [position, setPosition] = useState<[number, number] | null>(null)
    const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod")

    useEffect(() => {
        setMounted(true)

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    console.log("定位成功:", pos.coords.latitude, pos.coords.longitude, "精度:", pos.coords.accuracy)
                    const { latitude, longitude } = pos.coords
                    setPosition([latitude, longitude])
                },
                (err) => {
                    console.log("定位失败:", err.code, err.message)
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0
                }
            )
        }
    }, [])

    useEffect(() => {
        if (userData) {
            setAddress(prev => ({
                ...prev,
                fullName: prev.fullName || userData.name || "",
                mobile: prev.mobile || userData.mobile || ""
            }))
        }
    }, [userData])

    if (!mounted) return null

    const handleSearchQuery = async () => {
        if (!searchQuery.trim()) return

        setSearchLoading(true)

        try {
            const res = await axios.get(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&accept-language=en`
            )

            if (!res.data || res.data.length === 0) return

            const item = res.data[0]
            const lat = Number(item.lat)
            const lon = Number(item.lon)

            setPosition([lat, lon])

            const addr = item.address || {}

            setAddress(prev => ({
                ...prev,
                fullAddress: item.display_name || prev.fullAddress || "",
                city: addr.city || addr.town || addr.village || addr.county || prev.city || "",
                province: addr.state || addr.region || prev.province || "",
                pincode: addr.postcode || prev.pincode || ""
            }))
        } catch (error) {
            console.error("Search error:", error)
        } finally {
            setSearchLoading(false)
        }
    }

    const handleCod = async () => {
        if(!position){
            return null
        }
        try {
            const result = await axios.post("/api/user/order", {
                userId: userData?._id,
                items: cartData.map(item => (
                    {
                        grocery: item._id,
                        name: item.name,
                        price: item.price,
                        unit: item.unit,
                        quantity: item.quantity,
                        image: item.image
                    }
                )),
                totalAmount: finalTotal,
                address: {
                    fullName: address.fullName,
                    mobile: address.mobile,
                    city: address.city,
                    province: address.province,
                    fullAddress: address.fullAddress,
                    pincode: address.pincode,
                    latitude: position[0],
                    longitude: position[1]
                },
                paymentMethod
            })
            router.push("/user/order-success")
            console.log(result.data);
        } catch (error) {
            console.log(error);
        }
    }

    const handleOnlinePayment = async () => {
        if(!position){
            return null
        }
        try {
            const result = await axios.post("/api/user/payment", {
                userId: userData?._id,
                items: cartData.map(item => (
                    {
                        grocery: item._id,
                        name: item.name,
                        price: item.price,
                        unit: item.unit,
                        quantity: item.quantity,
                        image: item.image
                    }
                )),
                totalAmount: finalTotal,
                address: {
                    fullName: address.fullName,
                    mobile: address.mobile,
                    city: address.city,
                    province: address.province,
                    fullAddress: address.fullAddress,
                    pincode: address.pincode,
                    latitude: position[0],
                    longitude: position[1]
                },
                paymentMethod
            })
            window.location.href = result.data.url
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <div className='w-[95%] md:w-[80%] mx-auto py-10 relative'>
            <motion.button
                className='absolute top-2 left-0 flex items-center gap-2 text-green-700 hover:text-green-800 font-medium transition-all'
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push("/user/cart")}
            >
                <ArrowLeft size={16} />
                <span>Back to Cart</span>
            </motion.button>

            <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className='text-3xl md:text-4xl font-bold text-green-700 text-center mb-10'
            >
                CheckOut
            </motion.h1>

            <div className='grid md:grid-cols-2 gap-8'>
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className='bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100'
                >
                    <h2 className='text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2'>
                        <MapPin className='text-green-700' /> Delivery Address
                    </h2>

                    <div className='space-y-4'>
                        <div className='relative'>
                            <User className='absolute left-3 top-3 text-green-600' size={18} />
                            <input
                                type="text"
                                value={address.fullName ?? ""}
                                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                                placeholder='Full Name'
                                className='pl-10 w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 transition-all'
                            />
                        </div>

                        <div className='relative'>
                            <Phone className='absolute left-3 top-3 text-green-600' size={18} />
                            <input
                                type="text"
                                value={address.mobile ?? ""}
                                onChange={(e) => setAddress({ ...address, mobile: e.target.value })}
                                placeholder='Mobile Number'
                                className='pl-10 w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 transition-all'
                            />
                        </div>

                        <div className='relative'>
                            <Home className='absolute left-3 top-3 text-green-600' size={18} />
                            <input
                                type="text"
                                value={address.fullAddress ?? ""}
                                onChange={(e) => setAddress({ ...address, fullAddress: e.target.value })}
                                placeholder='Full address'
                                className='pl-10 w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 transition-all'
                            />
                        </div>

                        <div className='grid grid-cols-3 gap-3'>
                            <div className='relative'>
                                <Building className='absolute left-3 top-3 text-green-600' size={18} />
                                <input
                                    type="text"
                                    value={address.city ?? ""}
                                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                                    placeholder='city'
                                    className='pl-10 w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 transition-all'
                                />
                            </div>
                            <div className='relative'>
                                <Navigation className='absolute left-3 top-3 text-green-600' size={18} />
                                <input
                                    type="text"
                                    value={address.province ?? ""}
                                    onChange={(e) => setAddress({ ...address, province: e.target.value })}
                                    placeholder='province'
                                    className='pl-10 w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 transition-all'
                                />
                            </div>
                            <div className='relative'>
                                <Building className='absolute left-3 top-3 text-green-600' size={18} />
                                <input
                                    type="text"
                                    value={address.pincode ?? ""}
                                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                                    placeholder='pincode'
                                    className='pl-10 w-full border border-gray-300 rounded-lg p-3 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 transition-all'
                                />
                            </div>
                        </div>

                        <div className='flex gap-2 mt-3'>
                            <input
                                type="text"
                                placeholder='search city or area'
                                className='flex-1 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none'
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSearchQuery()
                                }}
                            />
                            <button
                                type='button'
                                className='bg-green-600 text-white px-5 rounded-lg hover:bg-green-700 transition-all font-medium'
                                onClick={handleSearchQuery}
                            >
                                {searchLoading ? <Loader2 size={16} className='animate-spin' /> : "Search"}
                            </button>
                        </div>

                        <div className='bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 h-87.5 md:h-112.5'>
                            <MapView position={position} setPosition={setPosition} setAddress={setAddress} />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className='bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 h-fit'
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h2 className='text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2'>
                        <CreditCard className='text-green-600' /> Payment Method
                    </h2>

                    <div className='space-y-4 mb-6'>
                        <button
                            type='button'
                            onClick={() => setPaymentMethod("online")}
                            className={`flex items-center gap-3 w-full border rounded-lg p-3 transition-all ${
                                paymentMethod === "online"
                                    ? "border-green-600 bg-green-50 shadow-sm"
                                    : "hover:bg-gray-50"
                            }`}
                        >
                            <CreditCardIcon className='text-green-600' />
                            <span className='font-medium text-gray-700'>Pay Online (Stripe)</span>
                        </button>

                        <button
                            type='button'
                            onClick={() => setPaymentMethod("cod")}
                            className={`flex items-center gap-3 w-full border rounded-lg p-3 transition-all ${
                                paymentMethod === "cod"
                                    ? "border-green-600 bg-green-50 shadow-sm"
                                    : "hover:bg-gray-50"
                            }`}
                        >
                            <Truck className='text-green-600' />
                            <span className='font-medium text-gray-700'>Cash on Delivery</span>
                        </button>
                    </div>

                    <div className='border-t pt-4 text-gray-700 space-y-2 text-sm sm:text-base'>
                        <div className='flex justify-between'>
                            <span className='font-semibold'>Subtotal</span>
                            <span className='font-semibold text-green-700'>￥{Number(subTotal ?? 0).toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='font-semibold'>Delivery Fee</span>
                            <span className='font-semibold text-green-700'>￥{Number(deliveryFee ?? 0).toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between font-bold text-lg border-t pt-3'>
                            <span className='font-semibold'>Total</span>
                            <span className='font-semibold text-green-700'>￥{Number(finalTotal ?? 0).toFixed(2)}</span>
                        </div>
                    </div>
                    <motion.button className='w-full mt-6 bg-green-600 text-white py-3 rounded-full hover:bg-green-700 transition-all font-semibold' whileTap={{scale: 0.93}}
                    onClick={() => {
                        if(paymentMethod == "cod"){
                            handleCod()
                        } else {
                            handleOnlinePayment()
                        }
                    }}
                    >
                        {paymentMethod == "cod" ? "Place Order" : "Pay & Place Order"}
                    </motion.button>
                </motion.div>
            </div>
        </div>
    )
}

export default CheckoutPage