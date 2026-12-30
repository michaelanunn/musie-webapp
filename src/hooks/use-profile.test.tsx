import { fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ProfileProvider, useProfile } from "./use-profile";

const mocks = vi.hoisted(() => ({ callback: null as null | ((event: string, session: unknown) => void), user: { id: "one" }, row: { id: "one", name: "", username: null, bio: "", emoji: "🎵" } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: {
    getUser: vi.fn(async () => ({ data: { user: mocks.user }, error: null })),
    onAuthStateChange: vi.fn((callback) => { mocks.callback = callback; return { data: { subscription: { unsubscribe: vi.fn() } } }; }),
  },
  from: vi.fn(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: mocks.row, error: null }) }) }) })),
} }));
function Draft() { const [value, setValue] = useState(""); return <input aria-label="Onboarding draft" value={value} onChange={(e) => setValue(e.target.value)} />; }
function Gate() { const { loading } = useProfile(); return loading ? <p>Loading</p> : <Draft />; }
it("preserves an unfinished draft when the same account refreshes or returns to the tab", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><ProfileProvider><Gate /></ProfileProvider></QueryClientProvider>);
  await screen.findByLabelText("Onboarding draft");
  fireEvent.change(screen.getByLabelText("Onboarding draft"), { target: { value: "My unfinished name" } });
  for (const event of ["SIGNED_IN", "TOKEN_REFRESHED", "USER_UPDATED"]) {
    await act(async () => { mocks.callback!(event, { user: mocks.user }); });
    await waitFor(() => expect((screen.getByLabelText("Onboarding draft") as HTMLInputElement).value).toBe("My unfinished name"));
  }
});