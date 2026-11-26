export const PhysicalCountStatus = {
   Draft: 1,
   InProgress: 2,
   Completed: 3,
   Cancelled: 4,
} as const;

export type PhysicalCountStatusEnum = (typeof PhysicalCountStatus)[keyof typeof PhysicalCountStatus];

export interface CreatePhysicalCountResponse {
   physical_count_id: string;
}

export interface PhysicalCountListItem {
   physical_count_id: string;
   status: PhysicalCountStatusEnum;
   notes: string | null;
   created_at: string;
   created_by_name: string | null;
   completed_at: string | null;
   total_lines: number;
}
