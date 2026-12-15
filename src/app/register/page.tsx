/* eslint-disable react-hooks/rules-of-hooks */
'use client'

import RegisterForm from '@/components/RegisterForm'
import Welcome from '@/components/Welcome'
import React, { useState } from 'react'
import {motion} from "react/motion"

const page = () => {

    const [step, setStep] = useState(1)

    return (
        <div>
            {step == 1 ? <Welcome nextStep = {setStep}/> : <RegisterForm/>}
            
        </div>
    )
}

export default page