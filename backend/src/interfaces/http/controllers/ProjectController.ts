import { Request, Response } from "express";

// Repositories
import { ProjectRepositoryImpl } from "../../../infrastructure/repositories/ProjectRepositoryImpl";
import { ProjectApprovalRepositoryImpl } from "../../../infrastructure/repositories/ProjectApprovalRepositoryImpl";
import { ProjectCommentRepositoryImpl } from "../../../infrastructure/repositories/ProjectCommentRepositoryImpl";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
import { ContributionRepositoryImpl } from "../../../infrastructure/repositories/ContributionRepositoryImpl";

// Use-cases
import { CreateProject } from "../../../application/use-cases/project/CreateProject";
import { EditProject } from "../../../application/use-cases/project/EditProject";
import { DeleteProject } from "../../../application/use-cases/project/DeleteProject";
import { ApproveProject } from "../../../application/use-cases/project/ApproveProject";
import { AddComment } from "../../../application/use-cases/project/AddComment";
import { AddProgressUpdate } from "../../../application/use-cases/project/AddProgressUpdate";
import { RequestProjectDone } from "../../../application/use-cases/project/RequestProjectDone";
import { ApproveProjectDone } from "../../../application/use-cases/project/ApproveProjectDone";
import { GetProjectTimeline } from "../../../application/use-cases/project/GetProjectTimeline";

const projectRepo = new ProjectRepositoryImpl();
const approvalRepo = new ProjectApprovalRepositoryImpl();
const commentRepo = new ProjectCommentRepositoryImpl();
const eventRepo = new ProjectEventRepositoryImpl();
const contributionRepo = new ContributionRepositoryImpl();

export class ProjectController {

  // 🟦 CREATE PROJECT (Manager only)
  static async create(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new CreateProject(projectRepo, approvalRepo, eventRepo);

      const project = await useCase.execute({
        ...req.body,
        created_by: req.user.id,
      });

      res.status(201).json(project);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 EDIT PROJECT (Manager only)
  static async edit(req: Request & { user?: any }, res: Response) {
    try {
      const { id } = req.params;

      const useCase = new EditProject(projectRepo, eventRepo);
      await useCase.execute(Number(id), req.user.id, req.body);

      res.json({ message: "Project updated successfully" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 DELETE PROJECT (Manager only, only pending)
  static async delete(req: Request, res: Response) {
    try {
      const useCase = new DeleteProject(projectRepo);
      await useCase.execute(Number(req.params.id));

      res.json({ message: "Project deleted successfully" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 LIST ALL PROJECTS (Manager + Contributor)
  static async list(req: Request, res: Response) {
    try {
      const projects = await projectRepo.listAll();
      res.json(projects);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 GET PROJECT DETAILS
  static async find(req: Request, res: Response) {
    try {
      const project = await projectRepo.findById(Number(req.params.id));

      if (!project)
        return res.status(404).json({ message: "Project not found" });

      res.json(project);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 APPROVE / REJECT PROJECT (Contributor only)
  static async approve(req: Request & { user?: any }, res: Response) {
    try {
      const { decision } = req.body;

      const useCase = new ApproveProject(
        projectRepo,
        approvalRepo,
        contributionRepo,
        eventRepo
      );

      const result = await useCase.execute(
        Number(req.params.id),
        req.user.id,
        decision
      );

      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 ADD COMMENT (Contributor only)
  static async comment(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new AddComment(commentRepo, eventRepo);

      await useCase.execute(
        Number(req.params.id),
        req.user.id,
        req.body.message
      );

      res.json({ message: "Comment added" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 MANAGER ADDS PROGRESS UPDATE
  static async progress(req: Request & { user?: any }, res: Response) {
    try {
      const { percentage, message } = req.body;

      const useCase = new AddProgressUpdate(projectRepo, eventRepo);

      await useCase.execute(
        Number(req.params.id),
        req.user.id,
        percentage,
        message
      );

      res.json({ message: "Progress update recorded" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 MANAGER REQUESTS DONE
  static async requestDone(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new RequestProjectDone(projectRepo, eventRepo);

      await useCase.execute(Number(req.params.id), req.user.id);

      res.json({ message: "Project sent for done review" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 CONTRIBUTORS VOTE DONE / NOT DONE
  static async voteDone(req: Request & { user?: any }, res: Response) {
    try {
      const useCase = new ApproveProjectDone(
        projectRepo,
        approvalRepo,
        eventRepo
      );

      const result = await useCase.execute(
        Number(req.params.id),
        req.user.id,
        req.body.decision
      );

      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  // 🟦 TIMELINE HISTORY (All users)
  static async timeline(req: Request, res: Response) {
    try {
      const useCase = new GetProjectTimeline(projectRepo, eventRepo, commentRepo);


      const timeline = await useCase.execute(Number(req.params.id));

      res.json(timeline);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
