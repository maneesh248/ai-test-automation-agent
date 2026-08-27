'use client';

import Image from 'next/image';
import React from 'react';
import { Button } from '../ui/button';
import { Link } from 'lucide-react';

function EmptyWorkspace() {
  const handleConnect = () => {
    // Trigger GitHub OAuth flow
    window.location.href = '/api/github';
  };

  return (
    <div className='flex flex-col mt-10 items-center justify-center pb-8'>
      <Image src={'/image.png'} alt='folder' width={70} height={70} />
      <h2 className='mt-5 font-medium text-2xl'>
        No Repository Connected
      </h2>
      <p className='text-center mx-10 text-gray-500 mt-2'>
        Connect your GitHub account and add a Repository to generate and run test cases.
      </p>
      <Button className='mt-4 gap-2' onClick={handleConnect}>
        <Link className='h-4 w-4' />
        Connect GitHub
      </Button>
    </div>
  );
}

export default EmptyWorkspace;
