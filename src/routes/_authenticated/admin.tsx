import {createFileRoute,redirect} from '@tanstack/react-router';
import {supabase} from '@/integrations/supabase/client';
import {pageHead} from '@/lib/head';
import {Admin} from '@/components/admin/Admin';
export const Route=createFileRoute('/_authenticated/admin')({beforeLoad:async()=>{const{data}=await supabase.auth.getUser();if(!data.user)throw redirect({to:'/auth'});const r=await supabase.rpc('has_role',{_user_id:data.user.id,_role:'admin'});if(r.data!==true)throw redirect({to:'/minha-conta'})},head:()=>pageHead('Painel administrativo','Gerenciamento privado da barbearia Gentil.'),component:Admin});
