import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { projectApi } from "../../api/projectApi";
import type { Project } from "../../api/projectApi";
import { useNavigate } from "react-router-dom";

const ProjectApprovalPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const loadProject = useCallback(async () => {
    if (!projectId) return;

    try {
      const res = await projectApi.getById(projectId);
      setProject(res.data);
    } catch {
      console.error("Failed to load project");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  // ------------------------------
  // APPROVE
  // ------------------------------
  const approve = async () => {
    if (!projectId) return;
    setProcessing(true);

    try {
      await projectApi.approve(projectId, "approved");
      alert("You have approved the project!");
      navigate("/projects");
    } catch {
      alert("Failed to approve project");
    } finally {
      setProcessing(false);
    }
  };

  // ------------------------------
  // DECLINE (uses approve() w/ rejected)
  // ------------------------------
  const decline = async () => {
    if (!projectId) return;
    setProcessing(true);

    try {
      await projectApi.approve(projectId, "rejected");
      alert("You have declined the project.");
      navigate("/projects");
    } catch {
      alert("Failed to decline project");
    } finally {
      setProcessing(false);
    }
  };

  if (loading)
    return <p className="text-center mt-5 text-white">Loading project...</p>;

  if (!project)
    return <p className="text-center mt-5 text-white">Project not found</p>;

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px 20px",
        background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
        color: "white",
      }}
    >
      <div className="container">
        <h2 className="fw-bold mb-4" style={{ letterSpacing: "1px" }}>
          Project Approval
        </h2>

        <div style={cardStyle} className="shadow-lg p-4">
          <h3 className="fw-bold mb-1">{project.title}</h3>

          <hr style={divider} />

          <section className="mb-4">
            <h5 className="fw-semibold">Description</h5>
            <p>{project.description}</p>
          </section>

          <section className="mb-4">
            <h5 className="fw-semibold">Timeline</h5>
            <p>
              <strong>Start:</strong> {project.start_date} <br />
              <strong>End:</strong> {project.end_date}
            </p>
          </section>

          <section className="mb-4">
            <h5 className="fw-semibold">Budget</h5>
            <p className="fs-5 fw-bold text-info">
              ₱{project.budget_amount.toLocaleString()}
            </p>
          </section>

          <section className="mb-4">
            <h5 className="fw-semibold">Status</h5>
            <span style={statusBadge}>{project.status}</span>
          </section>

          <section className="mb-4">
            <h5 className="fw-semibold">Progress</h5>

            <div className="progress" style={{ height: "14px" }}>
              <div
                className="progress-bar"
                style={{
                  width: `${project.progress_percentage}%`,
                  background: "#6FC3F7",
                }}
              ></div>
            </div>
            <p className="mt-2">{project.progress_percentage}% completed</p>
          </section>

          {/* BUTTONS */}
          <div className="d-flex gap-3 mt-4">
            <button
              className="btn w-100"
              disabled={processing}
              onClick={approve}
              style={approveBtn}
            >
              {processing ? "Processing..." : "Approve"}
            </button>

            <button
              className="btn w-100"
              disabled={processing}
              onClick={decline}
              style={declineBtn}
            >
              {processing ? "Processing..." : "Decline"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.15)",
  borderRadius: "18px",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255,255,255,0.25)",
  padding: "30px",
};

const divider: React.CSSProperties = {
  borderColor: "rgba(255,255,255,0.3)",
  margin: "20px 0",
};

const statusBadge: React.CSSProperties = {
  background: "#4EA5D9",
  padding: "8px 14px",
  borderRadius: "10px",
  fontWeight: 600,
};

const approveBtn: React.CSSProperties = {
  background: "#4EA5D9",
  padding: "12px",
  borderRadius: "12px",
  fontWeight: 600,
  border: "none",
};

const declineBtn: React.CSSProperties = {
  background: "#E63946",
  padding: "12px",
  borderRadius: "12px",
  fontWeight: 600,
  border: "none",
};

export default ProjectApprovalPage;
