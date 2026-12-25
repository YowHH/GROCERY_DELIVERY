'use client'

import React from 'react'
import { Provider } from 'react-redux'
import { store } from './store'
import CartHydrator from './CartHydrator'

const StoreProvider = ({children}: {children:React.ReactNode}) => {
  return (
    <Provider store={store}>
      <CartHydrator />
        {children}
    </Provider>
  )
}

export default StoreProvider