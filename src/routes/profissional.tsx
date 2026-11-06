import {createFileRoute} from '@tanstack/react-router';
import {Professional} from '@/components/site/PublicSections';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/profissional')({head:()=>pageHead('Gentil de Jesus Nunes','30 anos de experiência em cuidado masculino em Itu.'),component:Professional});
