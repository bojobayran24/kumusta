import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().email(),
});

export const signUpSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
