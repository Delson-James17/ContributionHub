import { ProjectRepository } from "../../../infrastructure/repositories/ProjectRepository";
import { ProjectApprovalRepositoryImpl } from "../../../infrastructure/repositories/ProjectApprovalRepositoryImpl";
import { ProjectEventRepositoryImpl } from "../../../infrastructure/repositories/ProjectEventRepositoryImpl";
import { supabase } from "../../../infrastructure/supabase/supabaseClient";

export class CreateProject {
  constructor(
    private projectRepo: ProjectRepository,
    private approvalRepo: ProjectApprovalRepositoryImpl,
    private eventRepo: ProjectEventRepositoryImpl
  ) {}

  async execute(input: {
    title: string;
    description: string;
    budget_amount: number;
    start_date: string | null;
    end_date: string | null;
    created_by: number;
  }) {

    // STEP 1 — Create project
    const project = await this.projectRepo.create({
      title: input.title,
      description: input.description,
      budget_amount: input.budget_amount,
      start_date: input.start_date,
      end_date: input.end_date,
      created_by: input.created_by,
      status: "pending",
      progress_percentage: 0,
    });

    // STEP 2 — Fetch ALL contributors from users table
    const { data: contributors, error: contribErr } = await supabase
      .from("users")
      .select("id")
      .eq("role", "contributor");

    if (contribErr) throw contribErr;

    if (!contributors || contributors.length === 0) {
      throw new Error("No contributors found in system");
    }

    // STEP 3 — Prepare approval rows
    const approvals = contributors.map((c) => ({
      project_id: project.id,
      user_id: c.id,
      status: "pending",
    }));

    // STEP 4 — Insert approval records
    await this.approvalRepo.createMany(approvals);

    // STEP 5 — Log project creation
    await this.eventRepo.log({
      project_id: project.id,
      type: "created",
      message: `Project created: ${project.title}`,
      created_by: input.created_by,
    });

    return project;
  }
}
