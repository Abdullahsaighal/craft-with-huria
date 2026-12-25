import "server-only";

import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAdminClient() {
  await requireAdmin();
  return createSupabaseServerClient();
}
