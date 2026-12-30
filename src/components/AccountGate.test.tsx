import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AccountGate } from "./AccountGate";
const state = vi.hoisted(() => ({ user: null as {id: string} | null, accountProfile: null as {onboarding_completed: boolean} | null, loading: false, error: null, retry: vi.fn() }));
vi.mock("@/hooks/use-profile", () => ({ useProfile: () => state }));
function open(path: string) { render(<MemoryRouter initialEntries={[path]}><AccountGate><Routes><Route path="/" element={<p>Real feed</p>} /><Route path="/landing" element={<p>Welcome</p>} /><Route path="/sign-up" element={<p>Create account</p>} /><Route path="/sign-in" element={<p>Sign in page</p>} /><Route path="/onboarding" element={<p>Choose your details</p>} /></Routes></AccountGate></MemoryRouter>); }
beforeEach(() => { state.user = null; state.accountProfile = null; });
it("sends signed-out visitors to landing", () => { open("/"); expect(screen.getByText("Welcome")).toBeTruthy(); });
it("sends incomplete Google accounts to onboarding", () => { state.user = {id:"one"}; open("/"); expect(screen.getByText("Choose your details")).toBeTruthy(); });
it("does not repeat completed onboarding", () => { state.user = {id:"one"}; state.accountProfile = {onboarding_completed:true}; open("/onboarding"); expect(screen.getByText("Real feed")).toBeTruthy(); });
it("lets signed-out visitors open sign-up", () => { open("/sign-up"); expect(screen.getByText("Create account")).toBeTruthy(); });
it("sends a new email account from sign-up to onboarding", () => { state.user = {id:"one"}; open("/sign-up"); expect(screen.getByText("Choose your details")).toBeTruthy(); });
it("explains an expired confirmation link on sign-in", () => { open("/onboarding#error=access_denied&error_code=otp_expired"); expect(screen.getByText("Sign in page")).toBeTruthy(); });
