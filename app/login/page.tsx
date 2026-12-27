import { redirect } from "next/navigation";
import { Brand } from "../brand";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { LoginGalaxyDust } from "./galaxy-dust";
import { GoogleButton } from "./google-button";
import { SceneSlot } from "../scene-slot";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) redirect("/");
  const { error } = await searchParams;

  return (
    <main className="login-page">
      <LoginGalaxyDust />
      <SceneSlot mode="login" />
      <section className="login-panel" aria-labelledby="login-title">
        <h1 id="login-title"><Brand /></h1>
        <p>Practice data structures and algorithms, and save your progress as you go.</p>
        {error === "callback" && <p role="alert">Google sign-in didn’t finish. Try again.</p>}
        <GoogleButton />
      </section>
    </main>
  );
}
