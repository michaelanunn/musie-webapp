import { usernameProblem } from "./username";

it.each(["maya.music", "a1", "maya_55", "satoshi_tanaka", "bass_holland", "classical.bassist", "scunthorpe_band", "musictherapist", "hancock"])("allows %s", (name) => {
  expect(usernameProblem(name)).toBeNull();
});
it.each(["m", "abcdefghijklmnopqrstuvwxy"])("requires 2 to 24 characters: %s", (name) => { expect(usernameProblem(name)).toMatch(/2 to 24/); });
it.each(["maya!", "maya chen", "máya", "maya🎻", "maya-chen"])("refuses unusual characters: %s", (name) => { expect(usernameProblem(name)).toMatch(/only use/); });
it("refuses a period at the end", () => { expect(usernameProblem("maya.")).toMatch(/end with a period/); });
it.each(["fuck", "f.u.c.k", "FuuuckYou", "sh1t", "s_h_i_t", "ass55", "b1tch.x"])("refuses profanity, including disguised spellings: %s", (name) => { expect(usernameProblem(name)).toMatch(/profanity/); });
