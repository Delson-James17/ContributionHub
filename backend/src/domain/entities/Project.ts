export type ProjectStatus =
  | "pending"
  | "active"
  | "pending_done_review"
  | "completed"
  | "closed";

export interface Project {
  id: number;
  title: string;
  description: string;
  budget_amount: number;
  start_date: string | null;
  end_date: string | null;
  progress_percentage: number;
  status: ProjectStatus;
  created_by: number;
  created_at: string;
}
