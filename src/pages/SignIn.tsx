import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { PianoBanner } from "@/components/PianoBanner";
import { authReturnError, signUpErrorMessage } from "@/lib/auth-messages";
import musieLogo from "@/assets/musie-logo.jpeg.asset.json";

const copy = {
  "sign-in": {
    title: "Welcome back.",
    intro: "Continue with your email and password.",
    submit: "Sign in",
    submitting: "Signing in…",
    switchText: "New to Musie?",
    switchLabel: "Create an account",
    switchTo: "/sign-up",
  },
  "sign-up": {
    title: "Create your account.",
    intro: "Sign up with your email and a password.",
    submit: "Create account",
    submitting: "Creating account…",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchTo: "/sign-in",
  },
};

const confirmationRedirect = () => `${window.location.origin}/onboarding`;

const SignIn = ({ mode = "sign-in" }: { mode?: "sign-in" | "sign-up" }) => {
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(() => authReturnError(location) ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState("");
  const isSignUp = mode === "sign-up";
  const text = copy[mode];

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setMessage("");
    setSubmitting(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: confirmationRedirect() } });
        if (error) setMessage(signUpErrorMessage(error));
        // Without a session the account still needs confirming; with one, AccountGate opens onboarding.
        else if (!data.session) setUnconfirmedEmail(email);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error?.code === "email_not_confirmed") setUnconfirmedEmail(email);
        else if (error) setMessage("Couldn't sign in. Check your email and password and try again.");
      }
    } catch {
      setMessage(`Couldn't reach ${isSignUp ? "sign-up" : "sign-in"}. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    setMessage("");
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email: unconfirmedEmail, options: { emailRedirectTo: confirmationRedirect() } });
      if (!error) setMessage("A new link is on its way.");
      else if (error.code?.startsWith("over_")) setMessage(signUpErrorMessage(error));
      else setMessage("Couldn't send a new link. Please try again.");
    } catch {
      setMessage("Couldn't send a new link. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-landing text-foreground">
      <PianoBanner realistic />
      <main className="mx-auto max-w-5xl px-6 pb-16 sm:px-10">
        <header className="flex justify-center border-b border-foreground/15 py-7">
          <Link to="/landing" aria-label="Musie landing page" className="inline-flex items-center gap-2 text-xl font-bold tracking-[-0.06em]">
            <img src={musieLogo.url} alt="" aria-hidden="true" className="h-7 w-7 rounded-md object-cover" />
            MUSIE
          </Link>
        </header>
        <div className="mx-auto max-w-sm pt-12 sm:pt-20">
          <Link to="/landing" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to Musie
          </Link>
          {unconfirmedEmail ? (
            <section>
              <h1 className="mt-8 text-4xl font-semibold tracking-[-0.05em]">Check your email.</h1>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Open the confirmation link sent to <span className="break-words text-foreground">{unconfirmedEmail}</span> to continue.
              </p>
              <Button type="button" variant="outline" disabled={submitting} onClick={resend} className="mt-8 h-11 w-full">
                {submitting ? "Sending…" : "Send a new link"}
              </Button>
              {message && <p role="status" className="mt-5 text-sm leading-relaxed text-muted-foreground">{message}</p>}
              <button type="button" onClick={() => { setUnconfirmedEmail(""); setMessage(""); }} className="mt-5 text-sm underline underline-offset-4">
                Use a different email
              </button>
            </section>
          ) : (
            <>
              <h1 className="mt-8 text-4xl font-semibold tracking-[-0.05em]">{text.title}</h1>
              <p className="mt-3 text-base text-muted-foreground">{text.intro}</p>
              <form className="mt-8 space-y-5" onSubmit={submit}>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">Email</label>
                  <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">Password</label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={isSignUp ? "new-password" : "current-password"}
                      minLength={isSignUp ? 8 : undefined}
                      aria-describedby={isSignUp ? "password-hint" : undefined}
                      required
                      className="h-11 pr-12"
                    />
                    <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {isSignUp && <p id="password-hint" className="text-xs text-muted-foreground">At least 8 characters.</p>}
                </div>
                <Button type="submit" disabled={submitting} className="h-11 w-full">{submitting ? text.submitting : text.submit}</Button>
                {message && <p role="alert" className="text-sm leading-relaxed text-muted-foreground">{message}</p>}
              </form>
            </>
          )}
          <p className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
            {text.switchText}{" "}
            <Link to={text.switchTo} className="text-foreground underline underline-offset-4">{text.switchLabel}</Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default SignIn;
