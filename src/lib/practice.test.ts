import { summarizePractice } from './practice';
it('shows zero with no practice',()=>expect(summarizePractice([],new Date(2026,11,28)).hours).toBe(0));
it('uses only real practice from this week',()=>expect(summarizePractice([{created_at:new Date(2026,11,28,12).toISOString(),minutes:30},{created_at:new Date(2026,11,21,12).toISOString(),minutes:60}],new Date(2026,11,28)).hours).toBe(0.5));
