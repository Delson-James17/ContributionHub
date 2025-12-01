import { ProjectCommentRepositoryImpl } from "../../../infrastructure/repositories/ProjectCommentRepositoryImpl";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
export class AddComment {
  constructor(
    private commentRepo: ProjectCommentRepositoryImpl,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(projectId: number, userId: number, message: string) {
    await this.commentRepo.add(projectId, userId, message);

    await this.eventRepo.log({
      project_id: projectId,
      type: "comment",
      message: `Contributor ${userId} commented: ${message}`,
      created_by: userId
    });
  }
}
