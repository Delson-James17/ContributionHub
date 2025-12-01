import { supabase } from "../supabase/supabaseClient";

export class ProjectEventRepositoryImpl {
  async log(event: {
    project_id: number;
    type: string;
    message: string;
    created_by: number;
    percentage?: number | null;
  }) {
    const { error } = await supabase.from("project_events").insert(event);
    if (error) throw error;
  }

  async list(projectId: number) {
    const { data, error } = await supabase
      .from("project_events")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at");
    if (error) throw error;
    return data;
  }
}
