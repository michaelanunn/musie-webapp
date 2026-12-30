/** Plain-language messages for failed email sign-up and confirmation emails. */
export function signUpErrorMessage(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists. Sign in instead.";
    case "weak_password":
      return error.message;
    case "email_address_invalid":
    case "validation_failed":
      return "That email address doesn't look right. Check it and try again.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts right now. Please wait a while and try again.";
    case "email_address_not_authorized":
      return "We can't send a confirmation email to this address yet. Try Continue with Google instead.";
    case "signup_disabled":
    case "email_provider_disabled":
      return "Email sign-up is turned off right now. Try Continue with Google instead.";
    default:
      return "Couldn't create your account. Please try again.";
  }
}

/** Supabase returns a failed confirmation or Google sign-in as error details in the page address. */
export function authReturnError({ hash, search }: { hash: string; search: string }): string | null {
  const params = [new URLSearchParams(hash.replace(/^#/, "")), new URLSearchParams(search)].find((p) => p.has("error"));
  if (!params) return null;
  return params.get("error_code") === "otp_expired"
    ? "That confirmation link has expired or was already used. Sign in below to continue or get a new link."
    : "Sign-in didn't finish. Please try again.";
}
