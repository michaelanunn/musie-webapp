import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SignIn from "./SignIn";

const auth = vi.hoisted(() => ({ signUp: vi.fn(), signInWithPassword: vi.fn(), resend: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));

function submit(mode: "sign-in" | "sign-up", button: string) {
  render(<MemoryRouter><SignIn mode={mode} /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "maya@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "practice-daily" } });
  fireEvent.click(screen.getByRole("button", { name: button }));
}
beforeEach(() => { vi.resetAllMocks(); });

it("creates an account and asks for confirmation when Supabase requires it", async () => {
  auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
  submit("sign-up", "Create account");
  expect(await screen.findByText("Check your email.")).toBeInTheDocument();
  expect(auth.signUp).toHaveBeenCalledWith({ email: "maya@example.com", password: "practice-daily", options: { emailRedirectTo: `${window.location.origin}/onboarding` } });
});

it("tells people with an account to sign in instead", async () => {
  auth.signUp.mockResolvedValue({ data: { session: null }, error: { code: "user_already_exists", message: "User already registered" } });
  submit("sign-up", "Create account");
  expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
  expect(screen.queryByText("Check your email.")).not.toBeInTheDocument();
});

it("offers a new link when an unconfirmed account signs in", async () => {
  auth.signInWithPassword.mockResolvedValue({ error: { code: "email_not_confirmed", message: "Email not confirmed" } });
  auth.resend.mockResolvedValue({ error: null });
  submit("sign-in", "Sign in");
  fireEvent.click(await screen.findByRole("button", { name: "Send a new link" }));
  expect(await screen.findByRole("status")).toHaveTextContent("on its way");
  expect(auth.resend).toHaveBeenCalledWith(expect.objectContaining({ type: "signup", email: "maya@example.com" }));
});
