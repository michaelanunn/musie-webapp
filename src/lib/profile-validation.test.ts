import { onboardingSchema, profileSchema } from "./profile-validation";
const profile = { name: "Maya Chen", username: "maya.music", bio: "", emoji: "🎻" };
const onboarding = { ...profile, instruments: ["violin"], selected_pieces: [1, 2, 3] };
it("requires a user-entered name instead of a temporary identity", () => { expect(profileSchema.safeParse({ ...profile, name: " " }).success).toBe(false); });
it("requires a username and normalizes its case", () => { expect(profileSchema.safeParse({ ...profile, username: "" }).success).toBe(false); expect(profileSchema.parse({ ...profile, username: "Maya.Music" }).username).toBe("maya.music"); });
it("requires one to three instruments", () => { expect(onboardingSchema.safeParse({ ...onboarding, instruments: [] }).success).toBe(false); expect(onboardingSchema.safeParse({ ...onboarding, instruments: ["piano", "guitar", "violin", "drums"] }).success).toBe(false); expect(onboardingSchema.safeParse(onboarding).success).toBe(true); });
it("requires three different pieces", () => { expect(onboardingSchema.safeParse({ ...onboarding, selected_pieces: [1, 2] }).success).toBe(false); expect(onboardingSchema.safeParse({ ...onboarding, selected_pieces: [1, 1, 2] }).success).toBe(false); });
it("allows emoji avatars, not photo URLs", () => { expect(profileSchema.safeParse(profile).success).toBe(true); expect(profileSchema.safeParse({ ...profile, emoji: "https://example.com/photo.jpg" }).success).toBe(false); });
