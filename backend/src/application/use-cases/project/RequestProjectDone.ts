import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
export class RequestProjectDone {
  constructor(
    private projectRepo: ProjectRepository,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(projectId: number, managerId: number) {
    await this.projectRepo.update(projectId, { status: "pending_done_review" });

    await this.eventRepo.log({
      project_id: projectId,
      type: "requested_done",
      message: "Manager requested project completion",
      created_by: managerId
    });
  }
}
