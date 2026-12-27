"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Button } from "@astryxdesign/core/Button";
import { FcGoogle } from "react-icons/fc";
import { getSupabaseConfig } from "@/lib/supabase-config";

export function GoogleButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function signIn() {
    setPending(true);
    setError(false);

    try {
      const { url, key } = getSupabaseConfig();
      const supabase = createBrowserClient(url, key);
      const result = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: new URL("/auth/callback", window.location.origin).href },
      });
      if (!result.error && result.data.url) return;
    } catch {
      // Provide the same retry prompt for client configuration and network errors.
    }

    setPending(false);
    setError(true);
  }

  return (
    <>
      <Button className="login-google-button" label="Continue with Google" variant="secondary" width="100%"
        icon={<FcGoogle aria-hidden="true" />} isLoading={pending} onClick={signIn} />
      {error && <p role="alert">Google sign-in couldn’t start. Try again.</p>}
    </>
  );
}
