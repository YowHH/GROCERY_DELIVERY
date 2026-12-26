'use client'

import { useState } from 'react'
import GroceryItemCard from './GroceryItemCard'
import { ArrowLeft, ArrowRight } from 'lucide-react'

const ITEMS_PER_PAGE = 8

export default function GroceryList({ items }: { items: any[] }) {
  const [page, setPage] = useState(1)
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE)

  const start = (page - 1) * ITEMS_PER_PAGE
  const currentItems = items.slice(start, start + ITEMS_PER_PAGE)

  return (
    <>
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6'>
        {currentItems.map((item: any) => (
          <GroceryItemCard key={item._id} item={item} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className='flex justify-center items-center gap-4 mt-8'>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className='px-4 py-2 rounded-full bg-green-600 text-white text-sm font-medium disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-green-700 transition-all'
          >
            <ArrowLeft/>
          </button>

          <span className='text-sm text-gray-700'>
             {page} / {totalPages} 
          </span>

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className='px-4 py-2 rounded-full bg-green-600 text-white text-sm font-medium disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-green-700 transition-all'
          >
            <ArrowRight/>
          </button>
        </div>
      )}
    </>
  )
}