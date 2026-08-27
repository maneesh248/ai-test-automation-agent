import { UserButton } from '@clerk/nextjs'
import React from 'react'
import styles from './WorkspaceHeader.module.css'

function WorkspaceHeader() {
    return (
        <div className='flex w-full justify-between p-4'>
            {/* logo */}
            <img src="/logo.svg" alt="logo" width={30} height={30} />
            {/* menu option */}
            <ul className='flex gap-5 text-md'>
                <li>Workspace</li>
                <li>Pricing</li>
                <li>Support</li>
            </ul>
            {/*  user nutton*/}
            <UserButton />
        </div>
    )
}

export default WorkspaceHeader