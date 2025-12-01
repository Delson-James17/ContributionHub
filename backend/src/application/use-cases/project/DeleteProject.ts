import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
export class DeleteProject {
  constructor(private projectRepo: ProjectRepository) {}

  async execute(projectId: number) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) throw new Error("Project not found");

    if (project.status !== "pending")
      throw new Error("Only pending projects can be deleted");

    await this.projectRepo.delete(projectId);
  }
}
