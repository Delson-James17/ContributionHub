import { useEffect, useState, useCallback, useContext } from "react";
import { Link } from "react-router-dom";
import { projectApi } from "../../api/projectApi";
import type { Project } from "../../api/projectApi";
import { AuthContext } from "../../context/AuthContext";

// Allow Bootstrap Modal to be recognized by TypeScript
declare global {
  interface Window {
    bootstrap: {
      Modal: new (element: HTMLElement) => {
        show: () => void;
        hide: () => void;
      };
    };
  }
}

const ProjectListPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const auth = useContext(AuthContext);

  /** Load Projects */
  const loadProjects = useCallback(async () => {
    try {
      const res = await projectApi.getAll();
      setProjects(res.data);
    } catch {
      console.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  /* ------------------------------------------------------------------
     OPEN APPROVE MODAL
  ------------------------------------------------------------------ */
  const openApproveModal = (project: Project) => {
    setSelectedProject(project);

    setTimeout(() => {
      const modalEl = document.getElementById("approveModal") as HTMLElement | null;
      if (modalEl && window.bootstrap) new window.bootstrap.Modal(modalEl).show();
    }, 50);
  };

  const closeApproveModal = () => setSelectedProject(null);

  /* ------------------------------------------------------------------
     APPROVE PROJECT
  ------------------------------------------------------------------ */
  const approveProject = async () => {
    if (!selectedProject) return;

    try {
      await projectApi.approve(String(selectedProject.id), "approved");

      setSuccessMessage("Project successfully approved!");

      const successModalEl = document.getElementById("successModal") as HTMLElement | null;
      if (successModalEl) new window.bootstrap.Modal(successModalEl).show();

      loadProjects();
    } catch {
      alert("Failed to approve project");
    }

    closeApproveModal();
  };

  /* ------------------------------------------------------------------
     DELETE PROJECT — Open Modal
  ------------------------------------------------------------------ */
  const openDeleteModal = (project: Project) => {
    setSelectedProject(project);

    setTimeout(() => {
      const modalEl = document.getElementById("deleteModal") as HTMLElement | null;
      if (modalEl && window.bootstrap) new window.bootstrap.Modal(modalEl).show();
    }, 50);
  };

  /* ------------------------------------------------------------------
     DELETE PROJECT — Execute
  ------------------------------------------------------------------ */
  const deleteProject = async () => {
    if (!selectedProject) return;

    try {
      await projectApi.delete(selectedProject.id);

      setSuccessMessage("Project deleted successfully!");

      const successModalEl = document.getElementById("successModal") as HTMLElement | null;
      if (successModalEl) new window.bootstrap.Modal(successModalEl).show();

      loadProjects();
    } catch {
      alert("Failed to delete project");
    }

    setSelectedProject(null);
  };

  /* ------------------------------------------------------------------
     RENDER PAGE
  ------------------------------------------------------------------ */
  if (loading)
    return <p className="text-center mt-5 text-white">Loading projects...</p>;

  return (
    <div style={pageStyle}>
      <div className="container">
        <h2 className="fw-bold mb-4" style={{ letterSpacing: "1px" }}>
          Projects
        </h2>

        <div style={cardStyle} className="p-4 shadow-lg">
          <div className="table-responsive">
            <table className="table table-hover table-borderless align-middle mb-0">
              <thead style={theadStyle}>
                <tr>
                  <th>Title</th>
                  <th>Manager ID</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>

              <tbody style={{ color: "white" }}>
                {projects.map((p) => (
                  <tr key={p.id} style={rowStyle}>
                    <td className="fw-bold">{p.title}</td>

                    <td>User #{p.created_by}</td>

                    <td>
                      <span style={statusBadge}>{p.status}</span>
                    </td>

                    <td>{p.progress_percentage}%</td>

                    <td className="text-center">

                      {/* View Project */}
                      <Link
                        to={`/projects/${p.id}`}
                        style={viewBtn}
                        className="btn btn-sm me-2"
                      >
                        View
                      </Link>

                      {/* Timeline */}
                      <Link
                        to={`/projects/${p.id}/timeline`}
                        style={timelineBtn}
                        className="btn btn-sm me-2"
                      >
                        Timeline
                      </Link>

                      {/* Approve Button — Contributor Only */}
                      {auth?.user?.role === "contributor" && (
                        <button
                          onClick={() => openApproveModal(p)}
                          style={approveBtn}
                          className="btn btn-sm"
                        >
                          Approve
                        </button>
                      )}

                      {/* Delete Button — Manager Only */}
                      {auth?.user?.role === "manager" && (
                        <button
                          onClick={() => openDeleteModal(p)}
                          style={deleteBtn}
                          className="btn btn-sm ms-2"
                        >
                          Delete
                        </button>
                      )}

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {projects.length === 0 && (
            <p className="text-center text-light mt-4">No projects found.</p>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------
          APPROVE MODAL
      ------------------------------------------------------------------ */}
      <div className="modal fade" id="approveModal" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ background: "#1D4350", color: "white" }}>
            <div className="modal-body text-center py-4">
              <h4 className="fw-bold mb-3">Confirm Approval</h4>
              <p className="mb-4">Approve <strong>{selectedProject?.title}</strong>?</p>

              <button className="btn btn-secondary me-3" data-bs-dismiss="modal">
                Cancel
              </button>

              <button className="btn btn-success" onClick={approveProject}>
                Yes, Approve
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------
          DELETE MODAL
      ------------------------------------------------------------------ */}
      <div className="modal fade" id="deleteModal" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ background: "#3B0D0D", color: "white" }}>
            <div className="modal-body text-center py-4">
              <h4 className="fw-bold text-danger mb-3">Delete Project</h4>
              <p className="mb-4">
                Are you sure you want to delete <br />
                <strong>{selectedProject?.title}</strong>?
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

      {/* ------------------------------------------------------------------
          SUCCESS MODAL (shared)
      ------------------------------------------------------------------ */}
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

/* ------------------ STYLES ------------------ */
const pageStyle = {
  minHeight: "100vh",
  padding: "40px 20px",
  background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
  color: "white",
};

const cardStyle = {
  background: "rgba(255,255,255,0.15)",
  borderRadius: "18px",
  border: "1px solid rgba(255,255,255,0.25)",
  backdropFilter: "blur(10px)",
};

const theadStyle = {
  background: "rgba(255,255,255,0.20)",
  color: "white",
};

const rowStyle = {
  background: "rgba(255,255,255,0.05)",
};

const statusBadge = {
  background: "#4EA5D9",
  padding: "6px 12px",
  borderRadius: "8px",
  fontWeight: 600,
  color: "white",
};

const viewBtn = {
  backgroundColor: "#4EA5D9",
  color: "white",
  borderRadius: "8px",
};

const timelineBtn = {
  backgroundColor: "#6FC3F7",
  color: "white",
  borderRadius: "8px",
};

const approveBtn = {
  backgroundColor: "#00C49F",
  color: "white",
  borderRadius: "8px",
};

const deleteBtn = {
  backgroundColor: "#DC3545",
  color: "white",
  borderRadius: "8px",
};

export default ProjectListPage;
