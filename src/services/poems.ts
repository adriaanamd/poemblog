import { getAuthHeaders, SUPABASE_URL } from "./client";

export interface Poem {
  id: string;
  title: string;
  content: string;
  author: string;
  excerpt: string | null;
  image_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export async function fetchPoemStats(): Promise<{
  total: number;
  published: number;
  drafts: number;
}> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/poems?stats=true`, { headers });
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

export async function fetchPoems(all = false): Promise<Poem[]> {
  const headers = await getAuthHeaders();
  const url = `${SUPABASE_URL}/functions/v1/poems${all ? "?all=true" : ""}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error("Failed to fetch poems");
  return res.json();
}

export async function fetchPoem(id: string): Promise<Poem> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/poems?id=${id}`, { headers });
  if (!res.ok) throw new Error("Failed to fetch poem");
  return res.json();
}

export async function createPoem(poem: Partial<Poem>): Promise<Poem> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/poems`, {
    method: "POST",
    headers,
    body: JSON.stringify(poem),
  });
  if (!res.ok) throw new Error("Failed to create poem");
  return res.json();
}

export async function updatePoem(id: string, poem: Partial<Poem>): Promise<Poem> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/poems?id=${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(poem),
  });
  if (!res.ok) throw new Error("Failed to update poem");
  return res.json();
}

export async function deletePoem(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/poems?id=${id}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) throw new Error("Failed to delete poem");
}
