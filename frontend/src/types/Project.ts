export interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  status?: string; // optional
  createdBy?: string; // optional
  managerName: string;
  progress: number;
  approvals: number;
  approvalsNeeded: number; // optional but recommended
}
