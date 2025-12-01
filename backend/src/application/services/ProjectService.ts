import { supabase } from "../../infrastructure/supabase/supabaseClient";
import { Project } from "../../domain/entities/Project";
import { TimelineEventType } from "../../domain/entities/TimelineEvent";

interface CreateProjectDTO {
  title: string;
  description: string;
  budget: number;
  startDate?: string | null;
  endDate?: string | null;
}

export class ProjectService {

  /** Create project, seed approvals, create timeline, notify contributors */
  static async createProject(managerId: number, dto: CreateProjectDTO): Promise<Project> {
    const { title, description, budget, startDate, endDate } = dto;

    const { data: project, error } = await supabase
      .from("projects")
      .insert({
        title,
        description,
        budget,
        start_date: startDate ?? null,
        end_date: endDate ?? null,
        progress: 0,
        status: "pending",
        created_by: managerId,
      })
      .select("*")
      .single();

    if (error || !project) throw new Error("Failed to create project");

    // Fetch all contributors
    const { data: contributors } = await supabase
      .from("users")
      .select("id")
      .eq("role", "contributor");

    // Insert approvals
    if (contributors?.length) {
      const approvals = contributors.map((c) => ({
        project_id: project.id,
        user_id: c.id,
        status: "pending",
      }));
      await supabase.from("project_approvals").insert(approvals);
    }

    // Timeline: created
    await ProjectService.addTimelineEvent({
      projectId: Number(project.id),
      title: "Project created",
      description: `Project "${title}" created by manager.`,
      eventType: "created",
      createdBy: Number(managerId),
      percentage: null,
    });

    return project as Project;
  }

  /** Update project progress */
  static async updateProgress(
    projectId: number,
    managerId: number,
    progress: number
  ): Promise<Project> {
    if (progress < 0 || progress > 100) throw new Error("Invalid progress");

    const { data: project, error } = await supabase
      .from("projects")
      .update({ progress })
      .eq("id", projectId)
      .select("*")
      .single();

    if (error || !project) throw new Error("Failed to update progress");

    await ProjectService.addTimelineEvent({
      projectId,
      title: "Progress updated",
      description: `Project progress updated to ${progress}%.`,
      eventType: "progress",
      createdBy: managerId,
      percentage: progress,
    });

    return project as Project;
  }

  /** Mark project as done */
  static async markDone(projectId: number, managerId: number): Promise<Project> {
    const now = new Date().toISOString();

    const { data: project, error } = await supabase
      .from("projects")
      .update({ status: "done", progress: 100, end_date: now })
      .eq("id", projectId)
      .select("*")
      .single();

    if (error || !project) throw new Error("Failed to mark project done");

    await ProjectService.addTimelineEvent({
      projectId,
      title: "Project completed",
      description: `Project "${project.title}" marked as done.`,
      eventType: "completed",
      createdBy: managerId,
      percentage: 100,
    });

    return project as Project;
  }

  /** Get timeline for a project */
  static async getTimeline(projectId: number) {
    const { data } = await supabase
      .from("project_timeline")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    return data;
  }

  /** Internal helper: add timeline event */
  static async addTimelineEvent(event: {
    projectId: number;
    title: string;
    description: string;
    eventType: TimelineEventType;
    createdBy: number;
    percentage: number | null;
  }) {
    const { projectId, title, description, eventType, createdBy, percentage } = event;

    const { error } = await supabase.from("project_timeline").insert({
      project_id: projectId,
      title,
      description,
      event_type: eventType,
      created_by: createdBy,
      percentage,
    });

    if (error) console.error("addTimelineEvent error:", error);
  }
}
