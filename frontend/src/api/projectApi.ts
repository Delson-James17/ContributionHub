import { api } from "./axiosClient";

// -------- Types ----------
export interface Project {
  id: number;
  title: string;
  description: string;
  budget_amount: number;
  start_date: string | null;
  end_date: string | null;
  progress_percentage: number;
  status: string;
  created_by: number;
}


export interface ProjectTimelineResponse {
  project: Project;
  timeline: {
    id: string;
    type: string;
    message: string;
    percentage?: number | null;
    created_by: number;
    created_at: string;
  }[];
}

// -------- API ----------
export const projectApi = {
  // GET /projects
  getAll: () => api.get<Project[]>("/projects"),

  // GET /projects/:id
  getById: (projectId: string | number) =>
    api.get<Project>(`/projects/${projectId}`),

  // POST /projects (Manager only)
  create: (body: {
    title: string;
    description: string;
    budget_amount: number;
    start_date: string | null;
    end_date: string | null;
    contributors: number[];
  }) => api.post("/projects", body),

  // PATCH /projects/:id (Manager)
  edit: (projectId: number, body: Partial<Project>) =>
    api.patch(`/projects/${projectId}`, body),

  // DELETE /projects/:id (Manager)
delete: (projectId: number) =>
  api.delete(`/projects/${projectId}`, {}),

  // POST /projects/:id/approve (Contributor)
  approve: (projectId: string | number, decision: "approved" | "rejected") =>
    api.post(`/projects/${projectId}/approve`, { decision }),

  // POST /projects/:id/comment
  comment: (projectId: string | number, message: string) =>
    api.post(`/projects/${projectId}/comment`, { message }),

  // POST /projects/:id/progress  (Manager)
  updateProgress: (
    projectId: string | number,
    percentage: number,
    message: string
  ) =>
    api.post(`/projects/${projectId}/progress`, {
      percentage,
      message,
    }),

  // POST /projects/:id/request-done  (Manager)
  requestDone: (projectId: string | number) =>
    api.post(`/projects/${projectId}/request-done`),

  // POST /projects/:id/done-vote (Contributor)
  voteDone: (projectId: string | number, decision: "done" | "not_done") =>
    api.post(`/projects/${projectId}/done-vote`, { decision }),

  // GET /projects/:id/timeline
  getTimeline: (projectId: string | number) =>
    api.get<ProjectTimelineResponse>(`/projects/${projectId}/timeline`),
};
