export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ProjectApproval {
  id: number;
  project_id: number;
  user_id: number;
  status: ApprovalStatus;
  approved_at: string | null;
  rejected_at: string | null;
}
