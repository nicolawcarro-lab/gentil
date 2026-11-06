import {createFileRoute} from '@tanstack/react-router';
import {Services} from '@/components/site/PublicSections';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/servicos')({head:()=>pageHead('Serviços','Corte masculino e barba. Consulte preços e agende com Gentil.'),component:Services});
