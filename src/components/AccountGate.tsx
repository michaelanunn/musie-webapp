import { useEffect, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useProfile } from "@/hooks/use-profile";
import { Button } from "@/components/ui/button";
import { authReturnError } from "@/lib/auth-messages";
import { forgetReturnPath, rememberReturnPath, returnPath } from "@/lib/return-path";

export const AccountGate = ({ children }: { children: ReactNode }) => {
  const { user, accountProfile, loading, error, retry } = useProfile();
  const location = useLocation();
  const { pathname, hash, search } = location;
  const inside = !!user && !!accountProfile?.onboarding_completed;
  const signedOut = !loading && !error && !user;
  useEffect(() => {
    if (signedOut) rememberReturnPath(pathname);
    else if (inside && pathname === returnPath()) forgetReturnPath();
  }, [signedOut, inside, pathname]);
  if (loading) return <div className="min-h-screen flex items-center justify-center" role="status">Loading your account…</div>;
  if (error) return <div className="min-h-screen flex flex-col gap-4 items-center justify-center"><p role="alert">{error}</p><Button onClick={retry}>Try again</Button></div>;
  const entry = pathname === "/landing" || pathname === "/sign-in" || pathname === "/sign-up";
  // A failed confirmation link or Google sign-in returns with error details; sign-in explains them.
  if (!user && pathname !== "/sign-in" && authReturnError(location)) return <Navigate to={{ pathname: "/sign-in", hash, search }} replace />;
  if (!user && !entry) return <Navigate to="/landing" replace />;
  if (user && !accountProfile?.onboarding_completed && pathname !== "/onboarding") return <Navigate to="/onboarding" replace />;
  if (inside && (entry || pathname === "/onboarding")) return <Navigate to={returnPath()} replace />;
  return <>{children}</>;
};
