import { useEffect, useState, useCallback, useContext } from "react";
import type { ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { projectApi } from "../../api/projectApi";
import type { Project } from "../../api/projectApi";
import { AuthContext } from "../../context/AuthContext";

declare global {
  interface Window {
    bootstrap: {
      Modal: new (element: HTMLElement) => { show: () => void; hide: () => void };
    };
  }
}

const ProjectDetailsPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newProgress, setNewProgress] = useState(0);

  const [successMessage, setSuccessMessage] = useState("");

  const auth = useContext(AuthContext);

  /* -------------------------------------
     LOAD PROJECT DETAILS
  ------------------------------------- */
  const loadProject = useCallback(async () => {
    if (!projectId) return;

    try {
      const res = await projectApi.getById(projectId);
      setProject(res.data);
      setNewProgress(res.data.progress_percentage);
    } catch (error) {
      console.error("Failed to load project:", error);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  /* -------------------------------------
     UPDATE PROGRESS
  ------------------------------------- */
  const updateProgress = async () => {
    if (!projectId) return;
    setUpdating(true);

    try {
      await projectApi.updateProgress(
        projectId,
        newProgress,
        `Progress updated to ${newProgress}%`
      );
      setSuccessMessage("Progress updated!");
      showSuccessModal();
      loadProject();
    } catch {
      alert("Failed to update progress.");
    }

    setUpdating(false);
  };

  /* -------------------------------------
     APPROVE PROJECT
  ------------------------------------- */
  const approve = async () => {
    if (!projectId) return;

    try {
      await projectApi.approve(projectId, "approved");
      setSuccessMessage("Approval submitted!");
      showSuccessModal();
      loadProject();
    } catch {
      alert("Approval failed.");
    }
  };

  /* -------------------------------------
     REQUEST DONE
  ------------------------------------- */
  const requestDone = async () => {
    if (!projectId) return;

    try {
      await projectApi.requestDone(projectId);
      setSuccessMessage("Project completion request sent!");
      showSuccessModal();
      loadProject();
    } catch {
      alert("Failed to request done.");
    }
  };

  const deleteProject = async () => {
    if (!projectId) return;

    try {
      await projectApi.delete(Number(projectId));

      setSuccessMessage("Project deleted successfully!");
      showSuccessModal();

      setTimeout(() => navigate("/projects"), 500);
    } catch {
      alert("Failed to delete project.");
    }
  };

  const showSuccessModal = () => {
    const modalEl = document.getElementById("successModal") as HTMLElement | null;
    if (modalEl) new window.bootstrap.Modal(modalEl).show();
  };

  /* -------------------------------------
     RENDER
  ------------------------------------- */
  if (loading)
    return <p className="text-center mt-5 text-white">Loading project...</p>;

  if (!project)
    return <p className="text-center mt-5 text-white">Project not found.</p>;

  return (
    <div style={pageStyle}>
      <div style={cardStyle} className="shadow-lg p-4">
        <h2 className="fw-bold">{project.title}</h2>

        <p className="opacity-75 mb-1">
          Managed by <strong>User #{project.created_by}</strong>
        </p>

        <hr style={dividerStyle} />

        {/* DESCRIPTION */}
        <Section title="Description">
          <p className="opacity-90">{project.description}</p>
        </Section>

        {/* TIMELINE */}
        <Section title="Timeline">
          <p>
            <strong>Start:</strong> {project.start_date} <br />
            <strong>End:</strong> {project.end_date}
          </p>
        </Section>

        {/* BUDGET */}
        <Section title="Budget">
          <p className="fs-5 fw-bold text-info">
            ₱{project.budget_amount.toLocaleString()}
          </p>
        </Section>

        {/* STATUS */}
        <Section title="Status">
          <span style={statusBadge}>{project.status}</span>
        </Section>

        {/* PROGRESS BAR */}
        <Section title="Progress">
          <div
            className="progress"
            style={{
              height: "18px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.2)",
            }}
          >
            <div
              className="progress-bar fw-bold"
              style={{
                width: `${project.progress_percentage}%`,
                background: "#6FC3F7",
              }}
            >
              {project.progress_percentage}%
            </div>
          </div>
        </Section>

        {/* UPDATE PROGRESS (MANAGER ONLY) */}
        {auth?.user?.role === "manager" && (
          <Section title="Update Progress">
            <input
              type="number"
              min={0}
              max={100}
              className="form-control"
              value={newProgress}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewProgress(Number(e.target.value))
              }
              style={inputStyle}
            />

            <button
              className="btn w-100 mt-3"
              disabled={updating}
              onClick={updateProgress}
              style={primaryBtn}
            >
              {updating ? "Updating..." : "Save Progress"}
            </button>
          </Section>
        )}

        {/* APPROVE BUTTON (Contributor) */}
        {auth?.user?.role === "contributor" && (
          <button className="btn w-100 mt-4" onClick={approve} style={approveBtn}>
            Approve Project
          </button>
        )}

        {/* REQUEST DONE (Manager) */}
        {auth?.user?.role === "manager" && (
          <button className="btn w-100 mt-3" onClick={requestDone} style={doneBtn}>
            Request Project Completion
          </button>
        )}
        {/* DELETE BUTTON (MANAGER ONLY) */}
        {auth?.user?.role === "manager" && (
          <button className="btn btn-danger mt-2 mb-3"  data-bs-toggle="modal" data-bs-target="#deleteModal">
            Delete Project
          </button>
        )}
      </div>

      {/* ---------------- DELETE MODAL ---------------- */}
      <div className="modal fade" id="deleteModal" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ background: "#3B0D0D", color: "white" }}>
            <div className="modal-body text-center py-4">
              <h4 className="fw-bold text-danger mb-3">Delete Project</h4>
              <p className="mb-4">
                Are you sure you want to delete <br />
                <strong>{project.title}</strong>?
              </p>

              <button className="btn btn-secondary me-3" data-bs-dismiss="modal">
                Cancel
              </button>

              <button className="btn btn-danger" onClick={deleteProject}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- SUCCESS MODAL ---------------- */}
      <div className="modal fade" id="successModal" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ background: "#0A2540", color: "white" }}>
            <div className="modal-body text-center py-4">
              <h4 className="fw-bold mb-3">Success!</h4>
              <p>{successMessage}</p>

              <button className="btn btn-info mt-3" data-bs-dismiss="modal">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

/* ---------------------------- STYLES ---------------------------- */

const pageStyle = {
  minHeight: "100vh",
  padding: "40px 20px",
  background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
  color: "white",
  display: "flex",
  justifyContent: "center",
};

const cardStyle = {
  width: "100%",
  maxWidth: "720px",
  borderRadius: "20px",
  background: "rgba(255,255,255,0.15)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255,255,255,0.25)",
  color: "#fff",
};

const dividerStyle = {
  borderColor: "rgba(255,255,255,0.3)",
};

const statusBadge = {
  background: "#4EA5D9",
  padding: "8px 15px",
  fontSize: "1rem",
  borderRadius: "10px",
  fontWeight: 600,
};

const inputStyle = {
  borderRadius: "12px",
  border: "none",
  padding: "12px",
  background: "rgba(255,255,255,0.85)",
};

const primaryBtn = {
  backgroundColor: "#4EA5D9",
  borderRadius: "12px",
  padding: "12px",
  fontWeight: 600,
  border: "none",
  color: "white",
};

const approveBtn = {
  background: "#00C49F",
  padding: "12px",
  borderRadius: "12px",
  fontWeight: 600,
  border: "none",
  color: "white",
};

const doneBtn = {
  background: "#212529",
  padding: "12px",
  borderRadius: "12px",
  fontWeight: 600,
  border: "none",
  color: "white",
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="mb-4">
    <h5 className="fw-semibold mb-2">{title}</h5>
    {children}
  </div>
);

export default ProjectDetailsPage;
