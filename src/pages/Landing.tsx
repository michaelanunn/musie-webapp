import { Link } from "react-router-dom";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PianoBanner } from "@/components/PianoBanner";
import musieLogo from "@/assets/musie-logo.jpeg.asset.json";

const highlights = [
  {
    title: "Track your practice",
    text: "Log sessions, keep your streak and watch pieces move to mastered.",
  },
  {
    title: "Students and teachers",
    text: "Share recordings, get feedback and follow progress together.",
  },
  {
    title: "Find your people",
    text: "Meet musicians, start a band and get discovered for what you play.",
  },
];

const Landing = () => {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState("");
  const signInWithGoogle = async () => {
    setSigningIn(true); setError("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/onboarding` } });
      if (error) throw error;
    } catch {
      setError("Couldn't start Google sign-in. Please try again."); setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-landing text-foreground">
      <PianoBanner realistic />

      <main className="mx-auto max-w-5xl px-6 pb-10 sm:px-10">
        <section className="flex flex-col items-center py-16 text-center sm:py-20">
          <img src={musieLogo.url} alt="Musie logo" className="mb-5 h-16 w-16 rounded-2xl object-cover" />
          <h1 className="text-[clamp(4rem,8vw,6rem)] font-bold leading-none tracking-[-0.06em]">
            MUSIE
          </h1>

          {/* Google-branded button: colours follow Google's guidelines, not the app palette */}
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={signingIn}
            className="mt-10 inline-flex h-12 w-64 items-center justify-center rounded-md border pl-3 pr-3 text-sm font-medium transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F", gap: 10 }}
          >
            <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            Continue with Google
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <Link to="/sign-in" className="mt-3 flex h-12 w-64 items-center justify-center rounded-md border border-foreground/30 text-sm transition-colors hover:bg-foreground/5">
            Continue with email
          </Link>
        </section>

        <section aria-label="What you can do with Musie" className="grid gap-8 border-t border-foreground/15 py-10 sm:grid-cols-3 sm:gap-10">
          {highlights.map(({ title, text }, index) => (
            <div key={title}>
              <span className="font-mono text-xs text-brass">0{index + 1}</span>
              <h2 className="mt-5 text-base font-semibold tracking-tight">{title}</h2>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>
        <footer className="flex flex-col gap-2 border-t border-foreground/15 pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span>Musie — made for musicians</span>
          <span>Practice. Connect. Grow.</span>
        </footer>
      </main>
    </div>
  );
};

export default Landing;
