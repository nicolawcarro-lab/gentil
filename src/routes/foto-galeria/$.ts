import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { parseGalleryStoragePath } from '@/lib/gallery-storage';

const contentTypes: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export const Route = createFileRoute('/foto-galeria/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const storagePath = parseGalleryStoragePath(params._splat);
        if (!storagePath) return new Response('Foto não encontrada.', { status: 404 });

        const supabaseUrl = process.env['SUPABASE_URL'];
        const publishableKey = process.env['SUPABASE_PUBLISHABLE_KEY'];
        if (!supabaseUrl || !publishableKey) {
          return new Response('Foto temporariamente indisponível.', { status: 503 });
        }

        const publicClient = createClient<Database>(supabaseUrl, publishableKey, {
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const headers = new Headers(
                typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
              );
              if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
              if (publishableKey.startsWith('sb_') && headers.get('Authorization') === `Bearer ${publishableKey}`) {
                headers.delete('Authorization');
              }
              headers.set('apikey', publishableKey);
              return fetch(input, { ...init, headers });
            },
          },
        });

        const { data: photo, error: photoError } = await publicClient
          .from('gallery_images')
          .select('id')
          .eq('storage_path', storagePath)
          .limit(1)
          .maybeSingle();
        if (photoError || !photo) return new Response('Foto não encontrada.', { status: 404 });

        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
        const { data: file, error: downloadError } = await supabaseAdmin.storage.from('gallery').download(storagePath);
        if (downloadError || !file) return new Response('Foto não encontrada.', { status: 404 });

        const extension = storagePath.split('.').pop()?.toLowerCase() ?? '';
        const contentType = contentTypes[extension];
        if (!contentType) return new Response('Foto não encontrada.', { status: 404 });

        return new Response(file, {
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(file.size),
            'Cache-Control': 'public, max-age=300',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      },
    },
  },
});
