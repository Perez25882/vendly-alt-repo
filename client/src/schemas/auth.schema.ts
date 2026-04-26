import { z } from 'zod';

/**
 * Regex to detect emojis and extended pictographics.
 * Uses the unicode 'u' flag for property escapes.
 * To block emojis, we refine with this regex.
 */
const noEmojiRegex = /^[^\p{Emoji_Presentation}\p{Extended_Pictographic}]*$/u;

const emojiErrorMessage = "Emojis are not allowed in this field for security and consistency.";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const signupSchema = z.object({
  fullName: z.string()
    .min(2, "Full Name is required.")
    .refine((val) => noEmojiRegex.test(val), {
      message: emojiErrorMessage,
    }),
  phoneNumber: z.string()
    .min(10, "Valid phone number is required.")
    .refine((val) => noEmojiRegex.test(val), {
      message: emojiErrorMessage,
    }),
  email: z.string().email("Please enter a valid email address."),
  password: z.string()
    .min(8, "Password must be at least 8 characters.")
    .refine((val) => noEmojiRegex.test(val), {
      message: emojiErrorMessage,
    }),
  confirmPassword: z.string().min(8, "Please confirm your password."),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
