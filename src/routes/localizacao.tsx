import {createFileRoute} from '@tanstack/react-router';
import {Location} from '@/components/site/PublicSections';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/localizacao')({head:()=>pageHead('Localização','Endereço, horários e contato da Gentil no PRIME 600 em Itu.'),component:Location});
