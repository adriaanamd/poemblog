import { getAuthHeaders, SUPABASE_URL, ANON_KEY } from "./client";
import { supabase } from "@/integrations/supabase/client";

export async function loginAdmin(email: string, password: string) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/auth?action=login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: ANON_KEY },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Login failed");
  }
  const data = await res.json();
  if (data.session) {
    await supabase.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });
  }
  return data;
}

export async function requestPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });

  if (error) throw error;
}

export async function checkAdmin(): Promise<boolean> {
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return false;
  const headers = await getAuthHeaders();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/auth?action=check-admin`, { headers });
  if (!res.ok) return false;
  const data = await res.json();
  return data.isAdmin;
}

export async function logout() {
  await supabase.auth.signOut();
}
