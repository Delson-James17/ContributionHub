import { Request, Response } from "express";
import { supabase } from "../../../infrastructure/supabase/supabaseClient";

export class UserController {
  // Return logged-in user
  static async me(req: Request & { user?: any }, res: Response) {
    try {
      res.json(req.user);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  // Return list of contributors
  static async listContributors(req: Request, res: Response) {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("id, name, email, role")
        .eq("role", "contributor")
        .order("name", { ascending: true });

      if (error) throw error;

      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }
}
