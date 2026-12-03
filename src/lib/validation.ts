import { z } from 'zod';

// GitHub owner (user/org) and repo names: letters, digits, hyphens, underscores, dots.
const githubSegment = /^[A-Za-z0-9._-]+$/;

export const addRepoSchema = z.object({
  owner: z
    .string()
    .trim()
    .min(1, 'Owner is required.')
    .regex(githubSegment, 'Owner contains invalid characters.'),
  name: z
    .string()
    .trim()
    .min(1, 'Repository name is required.')
    .regex(githubSegment, 'Name contains invalid characters.'),
});

export type AddRepoInput = z.infer<typeof addRepoSchema>;
