import { z } from "zod";
import { usernameProblem } from "./username";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Add your name.").max(50),
  username: z.string().trim().toLowerCase().superRefine((value, ctx) => {
    const problem = usernameProblem(value);
    if (problem) ctx.addIssue({ code: z.ZodIssueCode.custom, message: problem });
  }),
  bio: z.string().trim().max(160),
  emoji: z.enum(["🎹", "🎸", "🎻", "🥁", "🎤", "🎺", "🎷", "🪕", "🎼", "🎧", "🎵", "🎶"]),
});
export const onboardingSchema = profileSchema.extend({
  instruments: z.array(z.enum(["piano", "guitar", "violin", "drums", "bass", "vocals"])).min(1).max(3),
  selected_pieces: z.array(z.number().int().positive()).length(3).refine((items) => new Set(items).size === 3, "Pick three different pieces."),
});
