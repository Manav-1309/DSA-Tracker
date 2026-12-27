import { redirect } from "next/navigation";
import { progressColumns, type Progress } from "./progress";
import { createSupabaseServerClient } from "./supabase-server";

export async function loadTracker() {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");
  const { data: progress } = await supabase.from("progress").select(progressColumns)
    .eq("user_id", auth.user.id).returns<Progress[]>();
  return { userId: auth.user.id, progress };
}
