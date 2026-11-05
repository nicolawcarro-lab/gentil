import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type GalleryItem = { id: string; caption: string; sort_order: number; storage_path: string | null; image_url: string; src: string };

export function useGallery() {
  return useQuery({
    queryKey: ["gallery"],
    queryFn: async (): Promise<GalleryItem[]> => {
      const { data, error } = await supabase.from("gallery_images").select("*").order("sort_order").order("created_at");
      if (error) throw error;
      const paths = data.filter((d) => d.storage_path).map((d) => d.storage_path!);
      const signed: Record<string, string> = {};
      if (paths.length) {
        const { data: urls } = await supabase.storage.from("gallery").createSignedUrls(paths, 60 * 60 * 24 * 7);
        urls?.forEach((u) => {
          if (u.path && u.signedUrl) signed[u.path] = u.signedUrl;
        });
      }
      return data.map((d) => ({ ...d, src: d.storage_path ? signed[d.storage_path] ?? "" : d.image_url }));
    },
  });
}

export function useServices(includeInactive = false) {
  return useQuery({
    queryKey: ["services", includeInactive],
    queryFn: async () => {
      let q = supabase.from("services").select("*").eq("archived", false).order("sort_order").order("name");
      if (!includeInactive) q = q.eq("active", true);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
}
