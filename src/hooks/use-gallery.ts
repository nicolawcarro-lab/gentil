import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { mediaUrl } from "@/lib/site";

export type GalleryItem = { id: string; caption: string; sort_order: number; storage_path: string | null; image_url: string; src: string };

export function useGallery() {
  return useQuery({
    queryKey: ["gallery"],
    queryFn: async (): Promise<GalleryItem[]> => {
      const { data, error } = await supabase.from("gallery_images").select("*").order("sort_order").order("created_at");
      if (error) throw error;
      return data.map((d) => ({
        ...d,
        src: mediaUrl(d.storage_path ? `/foto-galeria/${encodeURIComponent(d.storage_path)}` : d.image_url),
      }));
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
