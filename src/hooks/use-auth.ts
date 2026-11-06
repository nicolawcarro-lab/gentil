import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';
export const AuthContext = createContext<{user:User|null;ready:boolean;isAdmin:boolean}>({user:null,ready:false,isAdmin:false});
export const useAuth = () => useContext(AuthContext);
