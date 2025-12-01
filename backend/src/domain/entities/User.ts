export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: "manager" | "contributor";
  profile_image_url?: string;
  balance: number;
  is_active: boolean;
  created_at?: string;
}
