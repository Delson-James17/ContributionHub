export interface Contribution {
  id: number;
  project_id: number | null;  // keep nullable for future project-based contributions
  user_id: number;
  amount: number;
  date_paid: string;
  proof_image_url: string | null;
  status: "pending" | "approved" | "rejected";
  reviewed_by?: number | null;
  reviewed_at?: string | null;
  created_at?: string;
}
