import React from 'react'

import { DataTable } from '@/components/compiled-components/sample.data-table'
import data from './data.json'

const Page = () => {
  return (
    <div className='text-xs'>
        <DataTable data={data}/> 
    </div>
  )
}

export default Page