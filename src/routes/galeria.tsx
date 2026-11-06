import {createFileRoute} from '@tanstack/react-router';
import {Gallery} from '@/components/site/PublicSections';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/galeria')({head:()=>pageHead('Galeria','Fotografias reais dos trabalhos de Gentil.'),component:Gallery});
