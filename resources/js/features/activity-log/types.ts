export type ActivityRow = {
    id: number;
    log_name: string | null;
    description: string;
    event: string | null;
    causer: string | null;
    subject_type: string | null;
    properties: Record<string, unknown>;
    created_at: string;
};
