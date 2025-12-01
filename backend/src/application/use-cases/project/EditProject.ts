import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
export class EditProject {
  constructor(
    private projectRepo: ProjectRepository,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(projectId: number, managerId: number, data: any) {
    await this.projectRepo.update(projectId, data);

    await this.eventRepo.log({
      project_id: projectId,
      type: "edited",
      message: "Project updated",
      created_by: managerId
    });
  }
}
