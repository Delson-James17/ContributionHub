// src/application/services/ProjectEventService.ts
import {supabase} from "../../infrastructure/supabase/supabaseClient";

export class ProjectEventService {
  static async log(params: {
    project_id: string | number;
    type: string;
    description?: string;
    progress?: number;
  }) {
    const { error } = await supabase
      .from("project_events")
      .insert({
        project_id: params.project_id,
        type: params.type,
        description: params.description ?? null,
        progress: params.progress ?? null,
      });

    if (error) {
      console.error("Failed to log project event", error);
    }
  }
}
