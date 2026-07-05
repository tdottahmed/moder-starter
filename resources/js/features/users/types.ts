export type UserRow = {
    id: number;
    name: string;
    email: string;
    bio: string | null;
    avatar_url: string | null;
    roles: string[];
    email_verified_at: string | null;
    created_at: string;
};
