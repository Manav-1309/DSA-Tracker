"use server";

import { redirect } from "next/navigation";
import problems from "@/data/problems.json";
import { maxNoteLength, progressColumns, type Progress } from "@/lib/progress";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const problemIds = new Set(problems.map(({ id }) => id));

export async function saveProgress(expectedUserId: string, problemId: string, change: unknown): Promise<
  { row: Progress } | { error: string }
> {
  if (!problemIds.has(problemId) || !change || typeof change !== "object" ||
      !("field" in change) || !("value" in change)) {
    return { error: "This problem update is invalid." };
  }

  const { field, value } = change;
  if (field === "my_note") {
    if (typeof value !== "string" || [...value].length > maxNoteLength) {
      return { error: "Use 5,000 characters or fewer for a note." };
    }
  } else if ((field !== "solved" && field !== "revise") || typeof value !== "boolean") {
    return { error: "This problem update is invalid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user || auth.user.id !== expectedUserId) {
    return { error: "Your session changed. Reload the tracker before saving again." };
  }

  const { data, error } = await supabase.from("progress").upsert({
    user_id: auth.user.id,
    problem_id: problemId,
    [field]: value,
  }, {
    onConflict: "user_id,problem_id",
    defaultToNull: false,
  }).select(progressColumns).single<Progress>();

  if (error || !data) return { error: "Couldn’t save this change. Try again." };
  return { row: data };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) redirect("/?error=signout");
  redirect("/login");
}
