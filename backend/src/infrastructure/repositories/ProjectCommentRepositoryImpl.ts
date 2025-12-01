import { supabase } from "../supabase/supabaseClient";

export class ProjectCommentRepositoryImpl {
  async add(projectId: number, userId: number, message: string) {
    const { error } = await supabase.from("project_comments").insert({
      project_id: projectId,
      user_id: userId,
      message
    });
    if (error) throw error;
  }

  async list(projectId: number) {
    const { data, error } = await supabase
      .from("project_comments")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at");
    if (error) throw error;
    return data;
  }
}
