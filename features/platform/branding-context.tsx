'use client';
import { createContext,useContext } from 'react';
type Branding={name:string;contactEmail:string|null;contactPhone:string|null};
const Context=createContext<Branding>({name:'Cabfiy',contactEmail:null,contactPhone:null});
export const usePlatformBranding=()=>useContext(Context);
export function PlatformBranding({value,children}:{value:Branding;children:React.ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
