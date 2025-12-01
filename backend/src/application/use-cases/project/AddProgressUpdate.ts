import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
export class AddProgressUpdate {
  constructor(
    private projectRepo: ProjectRepository,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(projectId: number, managerId: number, progress_percentage: number, message: string) {
    await this.projectRepo.update(projectId, { progress_percentage });

    await this.eventRepo.log({
      project_id: projectId,
      type: "progress",
      message,
      percentage: progress_percentage,
      created_by: managerId
    });
  }
}
