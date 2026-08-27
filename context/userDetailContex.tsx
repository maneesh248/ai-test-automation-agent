'use client';
import { createContext } from 'react';



// Context can be undefined before provider mounts
export const UserDetailsContext = createContext<any>(null);