import { z } from 'zod';

export const userFormSchema = z.object({
    name: z.string().min(1, 'Name is required').max(255),
    email: z.email('Enter a valid email address').max(255),
    role: z.string().min(1, 'Select a role'),
});

export type UserFormValues = z.infer<typeof userFormSchema>;

export const createUserFormSchema = userFormSchema.extend({
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
