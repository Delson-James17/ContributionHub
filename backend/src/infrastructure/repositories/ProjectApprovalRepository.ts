import { ProjectApproval } from "../../domain/entities/ProjectApproval";

export interface ProjectApprovalRepository {
  createMany(approvals: Partial<ProjectApproval>[]): Promise<void>;
  updateApproval(
    projectId: number,
    userId: number,
    status: string
  ): Promise<void>;
  checkAllApproved(projectId: number): Promise<boolean>;
  // ✅ New: needed for ApproveProject auto-deduction & notifications
  listByProject(projectId: number): Promise<ProjectApproval[]>;
}
