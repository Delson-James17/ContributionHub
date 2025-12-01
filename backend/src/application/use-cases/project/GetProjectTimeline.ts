import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
import { ProjectCommentRepositoryImpl } from "../../../infrastructure/repositories/ProjectCommentRepositoryImpl";

export class GetProjectTimeline {
  constructor(
    private projectRepo: ProjectRepository,
    private eventRepo: ProjectEventRepositoryImpl,
    private commentRepo: ProjectCommentRepositoryImpl
  ) {}

  async execute(projectId: number) {
    // Ensure project exists
    const project = await this.projectRepo.findById(projectId);
    if (!project) throw new Error("Project not found");

    // Load events
    const events = await this.eventRepo.list(projectId);

    // Load comments
    const comments = await this.commentRepo.list(projectId);

    // Transform events → unified timeline item
    const eventItems = events.map((e: any) => ({
      id: `event-${e.id}`,
      type: e.type,
      message: e.message,
      percentage: e.percentage ?? null,
      created_by: e.created_by,
      created_at: e.created_at,
    }));

    // Transform comments → timeline item
    const commentItems = comments.map((c: any) => ({
      id: `comment-${c.id}`,
      type: "comment",
      message: c.message,
      created_by: c.user_id,
      created_at: c.created_at,
    }));

    // Merge both lists and sort chronologically
    const timeline = [...eventItems, ...commentItems].sort((a, b) =>
      a.created_at.localeCompare(b.created_at)
    );

    return {
      project: {
        id: project.id,
        title: project.title,
        description: project.description,
        status: project.status,
        progress: project.progress_percentage,
        start_date: project.start_date,
        end_date: project.end_date,
        created_by: project.created_by,
        created_at: project.created_at,
      },
      timeline,
    };
  }
}
