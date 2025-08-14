'use client';
import React from 'react';
import '../../../styles/loading.css';

const Loader = () => {
  return (
    <div className='w-full h-full'>
      <div className="banter-loader">
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
        <div className="banter-loader__box" />
      </div>
    </div>
  );
}

export default Loader;
