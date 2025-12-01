import { supabase } from "../supabase/supabaseClient";
import { Project } from "../../domain/entities/Project";
import { ProjectRepository } from "./ProjectRepository";

export class ProjectRepositoryImpl implements ProjectRepository {

async create(project: Partial<Project>): Promise<Project> {
    const { data, error } = await supabase
      .from("projects")
      .insert(project)
      .select("*")
      .single();

    if (error) throw error;
    return data;
  }

async update(id: number, fields: Partial<Project>): Promise<void> {
  // 1️⃣ Remove undefined fields
  const clean = Object.fromEntries(
    Object.entries(fields).filter(([_, v]) => v !== undefined)
  );

  // 2️⃣ Validate allowed statuses
  const allowed = ["pending", "active", "completed"];

  if (clean.status && !allowed.includes(clean.status as string)) {
    throw new Error(`Invalid status value: ${clean.status}`);
  }

  // 3️⃣ Apply update
  const { error } = await supabase
    .from("projects")
    .update({
      ...clean,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw error;
}

  
  async delete(id: number): Promise<void> {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw error;
  }

  async findById(id: number): Promise<Project | null> {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async listAll(): Promise<Project[]> {
    const { data, error } = await supabase.from("projects").select("*");
    if (error) throw error;
    return data || [];
  }
}
