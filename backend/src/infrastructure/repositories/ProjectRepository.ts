import { Project } from "../../domain/entities/Project";

export interface ProjectRepository {
  create(project: Partial<Project>): Promise<Project>;
  update(id: number, fields: Partial<Project>): Promise<void>;
  delete(id: number): Promise<void>;
  findById(id: number): Promise<Project | null>;
  listAll(): Promise<Project[]>;
}
