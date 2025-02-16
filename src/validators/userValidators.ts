import { z } from 'zod';

export const userRegistrationSchema = z.object({
  first_name: z.string().min(1).max(50),
  last_name: z.string().min(1).max(50),
  phone_number: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
});

export type UserRegistrationInput = z.infer<typeof userRegistrationSchema>; 