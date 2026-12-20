/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState } from 'react'
import { motion } from "motion/react"
import { ArrowRight, Bike, User, UserCog } from 'lucide-react'
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import { validatePhoneNumberLength } from 'libphonenumber-js'
import 'react-phone-number-input/style.css'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

const EditRoleMobile = () => {
    const [roles] = useState([
        { id: "admin", label: "Admin", icon: UserCog },
        { id: "user", label: "User", icon: User },
        { id: "deliveryBoy", label: "Delivery Boy", icon: Bike },
    ])

    const [selectedRole, setSelectedRole] = useState<string>()
    const [mobile, setMobile] = useState<string>("")
    const [lengthHint, setLengthHint] = useState("")
    const {update} = useSession()
    const router = useRouter()

    const handleEdit = async () =>{
        try {
            const result = await axios.post("/api/user/edit-role-mobile", {
                role: selectedRole,
                mobile
            })
            await update({role:selectedRole})
            router.push("/")
        } catch (error) {
            console.log(error);
        }
    }

    const allowedCountries = ['CN', 'SG', 'MY', 'TW', 'ID']

    const handleMobileChange = (value?: string) => {
        setMobile(value ?? "")
        if (!value) {
            setLengthHint("")
            return
        }
        const lengthResult = validatePhoneNumberLength(value)
        if (lengthResult === 'TOO_SHORT') {
            setLengthHint('')
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedRole) {
            alert('Please select your role')
            return
        }
        if (!mobile || !isValidPhoneNumber(mobile)) {
            alert('Please enter your valid phone number')
            return
        }
        console.log({ selectedRole, mobile })
    }

    return (
        <div onSubmit={handleSubmit} className='flex flex-col items-center min-h-screen p-6 w-full'>
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className='text-4xl md:text-5xl font-extrabold text-green-700 text-center mt-10'
            >
                Select Your Role
            </motion.h1>

            <div className='flex flex-row justify-center items-center gap-6 mt-10'>
                {roles.map((role) => {
                    const Icon = role.icon
                    const isSelected = selectedRole === role.id

                    return (
                        <motion.div
                            whileTap={{ scale: 0.9 }}
                            key={role.id}
                            onClick={() => setSelectedRole(role.id)}
                            className={`flex flex-col items-center justify-center w-48 h-44 rounded-2xl border-2 transition-all cursor-pointer ${
                                isSelected
                                    ? "border-green-600 bg-green-100 shadow-lg"
                                    : "border-gray-300 bg-white hover:bg-green-400"
                            }`}
                        >
                            <Icon />
                            <span>{role.label}</span>
                        </motion.div>
                    )
                })}
            </div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }}
            className='flex flex-col items-center mt-10'
            >
                <label htmlFor="mobile" className='text-gray-700 font-medium mb-2'>
                    Enter your Mobile Number
                </label>
                <PhoneInput
                    international
                    defaultCountry="CN"
                    countries={allowedCountries as any}
                    value={mobile}
                    onChange={handleMobileChange}
                    id="mobile"
                    className='w-64 md:w-80 px-4 py-3 rounded-xl border border-gray-300 focus-within:ring-2 focus-within:ring-green-500 text-gray-800
                    [&_.PhoneInputInput]:border-0
                    [&_.PhoneInputInput]:outline-none
                    [&_.PhoneInputInput]:shadow-none
                    [&_.PhoneInputInput]:bg-transparent
                    [&_.PhoneInputInput]:focus:outline-none
                    [&_.PhoneInputInput]:focus:ring-0
                    '
                />
                {lengthHint && (
                    <p className='text-red-500 text-sm mt-2'>{lengthHint}</p>
                )}

                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
                disabled={!selectedRole || !mobile || !isValidPhoneNumber(mobile)}
                className={`inline-flex items-center gap-2 font-semibold py-3 px-8 rounded-2xl shadow-md transition-all duration-200 mt-20 w-50
                ${selectedRole && mobile && isValidPhoneNumber(mobile)
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                onClick={handleEdit}
                >
                    Go to Home <ArrowRight/>
                </motion.button>
            </motion.div>
        </div>
    )
}

export default EditRoleMobile