import { supabase } from "@/integrations/supabase/client";

export async function uploadPoemImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("poem-images")
    .upload(fileName, file, { upsert: true });
  if (error) throw new Error("Failed to upload image");
  const { data } = supabase.storage.from("poem-images").getPublicUrl(fileName);
  return data.publicUrl;
}
