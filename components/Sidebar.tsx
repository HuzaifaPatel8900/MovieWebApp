import React from 'react'

const Sidebar = () => {
  return (
    <>
   <div className='min-w-58 bg-[#151515] h-full pl-10 '>
    <div className='text-white pt-10  text-2xl font-bold  '>DXX. <span className='text-[#FF0000]'>MOVIES</span></div>
    <div className='text-[#707070] mt-14 text-[15px]'>New feed</div>  
    <div className='gap-10 flex-col flex mt-10 text-[15px]'>
    <div className='flex gap-4 text-white cursor-pointer'><img src="/Vector.svg" alt="" />Browse</div>
    <div className='flex gap-4 text-white cursor-pointer'><img src="/Vector1.svg" alt="" />Watchlist</div>
    <div className='flex gap-4 text-white cursor-pointer'><img src="/Bell.svg" alt="" />Remind</div>
    </div>
    <div className='text-[#6C6C6C] text-[15px] mt-10 mb-7 '>Categories</div>
    <div className='text-[#888888] gap-2 flex flex-col'>
      <p className='cursor-pointer'>Action</p>
      <p className='cursor-pointer'>Horror</p>
      <p className='cursor-pointer'>Adventure</p>
      <p className='cursor-pointer'>Animation</p>
      <p className='cursor-pointer'>advanture,action</p>
      <p className='cursor-pointer'>SF, Advanture</p>
      <p className='cursor-pointer'>Crime</p>
      <p className='cursor-pointer'>Cartoon</p>
      <p className='cursor-pointer'>War</p>
      <p className='cursor-pointer'>Sport</p>
    </div>
    <div className='text-white mt-5 text-[15px]'>View More</div>  
    <button className='border border-gray-800 rounded-2xl cursor-pointer px-3'>Log Out</button>
    <div>
      
    </div>

   </div>
    </>
  )
}

export default Sidebar