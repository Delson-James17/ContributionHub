export interface Contribution {
  id: number;
  user_id: number;
  project_id: number | null;
  amount: number;
  date_paid: string;
  status: "pending" | "approved" | "rejected";
  proof_image_url: string | null;

  // Added on backend in listMine()
  proof_signed_url?: string | null;

  created_at: string;
  reviewed_by?: number | null;
  reviewed_at?: string | null;
  reviewed_by_name?: string | null;
}
