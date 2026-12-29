'use client'

import { ArrowRight, CheckCircle, Package } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react' 
import Link from 'next/link'

const page = () => {

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
            <motion.div className='relative'
            initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ 
                type: "spring", damping: 10, stiffness: 100
             }}
            >
                <CheckCircle className='text-green-600 w-24 h-24 md:w-28 md:h-28'/>
                <motion.div className='absolute inset-0'
                 initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: [0.3,0,0.3], scale: [1,0.6,1] }} transition={{ 
                    repeat: Infinity,
                    duration: 2,
                    ease: "easeInOut"
                }}
                >
                    <div className='w-full h-full rounded-full bg-green-700 md:h-28 blur-2xl'/>
                </motion.div>
            </motion.div>
            <motion.h1 className='text-3xl md:text-4xl font-bold text-green-700 mt-6'
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}
            >
                Order Placed Successfully
            </motion.h1>
            <motion.p className='text-gray-600 mt-3 text-sm md:text-base max-w-md'
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.6 }}
            >
                Thanks for shopping with us! Your order has been placed and is being process. You can track its progress in 
                <span className='font-semibold text-green-700'> My Order</span>.
            </motion.p>
            <motion.div className='mt-10'
            initial={{ y: 40, opacity: 0 }} animate={{ y: [0, -10, 0], opacity: 1 }} transition={{ 
                delay: 1,
                repeat: Infinity,
                duration: 2,
                ease: "easeInOut"
            }}
            >
                <Package className='w-16 h-16 md:w-20 md:h-20 text-green-500'/>
            </motion.div>
            <motion.div className='mt-12'
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 1.2 }}
            >
                <Link href={"/user/my-orders"}>
                    <motion.div whileHover={{scale: 1.04}} whileTap={{scale: 0.93}}
                    className='flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-base font-semibold px-8 py-3 rounded-full shadow-lg transition-all'>
                        Go to My Orders Page <ArrowRight/>
                    </motion.div>
                </Link>
            </motion.div>
        </div>
    )
}

export default page