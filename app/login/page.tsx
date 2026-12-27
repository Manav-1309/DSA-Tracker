import { redirect } from "next/navigation";
import Image from "next/image";
import brandWordmark from "../brand-wordmark.svg";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { GoogleButton } from "./google-button";
import { SceneSlot } from "../scene-slot";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) redirect("/");
  const { error } = await searchParams;

  return (
    <main className="login-page">
      <SceneSlot mode="login" />
      <section className="login-panel" aria-labelledby="login-title">
        <h1 id="login-title">
          <Image className="brand-lockup" src={brandWordmark} alt="DSA Tracker" sizes="250px" />
        </h1>
        <p>Sign in to view and save your progress.</p>
        {error === "callback" && <p role="alert">Google sign-in didn’t finish. Try again.</p>}
        <GoogleButton />
      </section>
    </main>
  );
}
