import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { projectApi } from "../../api/projectApi";
import { useNavigate } from "react-router-dom";
type CreateProjectForm = {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  budget: number;
};

const ProjectCreatePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateProjectForm>({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    budget: 0,
  });

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "budget" ? Number(value) : value,
    }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      await projectApi.create({
        title: form.title,
        description: form.description,
        budget_amount: form.budget,
        start_date: form.startDate || null,
        end_date: form.endDate || null,
        contributors: [],
      });

      // Show modal instead of alert
      setShowModal(true);

    } catch (err) {
      console.error(err);
      alert("Failed to create project.");
    } finally {
      setLoading(false);
    }
  };

  // Redirect after modal OK
  const handleModalClose = () => {
    setShowModal(false);
   navigate("/projects");
  };

  return (
    <>
      {/* MAIN UI */}
      <div
        style={{
          minHeight: "100vh",
          padding: "40px 20px",
          background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
          color: "white",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <div style={cardStyle} className="shadow-lg p-4 w-100">
          <h2 className="fw-bold mb-4 text-center" style={{ letterSpacing: "1px" }}>
            Create New Project
          </h2>

          <form onSubmit={submit}>

            <FormGroup label="Project Title">
              <input
                name="title"
                className="form-control"
                style={inputStyle}
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Enter project title"
              />
            </FormGroup>

            <FormGroup label="Description">
              <textarea
                name="description"
                className="form-control"
                style={{ ...inputStyle, height: "100px" }}
                value={form.description}
                onChange={handleChange}
                required
                placeholder="Describe the project"
              />
            </FormGroup>

            <div className="row">
              <div className="col-md-6">
                <FormGroup label="Start Date">
                  <input
                    type="date"
                    name="startDate"
                    className="form-control"
                    style={inputStyle}
                    value={form.startDate}
                    onChange={handleChange}
                    required
                  />
                </FormGroup>
              </div>

              <div className="col-md-6">
                <FormGroup label="End Date">
                  <input
                    type="date"
                    name="endDate"
                    className="form-control"
                    style={inputStyle}
                    value={form.endDate}
                    onChange={handleChange}
                    required
                  />
                </FormGroup>
              </div>
            </div>

            <FormGroup label="Project Budget (₱)">
              <input
                type="number"
                name="budget"
                className="form-control"
                style={inputStyle}
                value={form.budget}
                min={1}
                required
                onChange={handleChange}
                placeholder="Enter budget amount"
              />
            </FormGroup>

            <button
              className="btn w-100 mt-3"
              type="submit"
              disabled={loading}
              style={buttonStyle}
            >
              {loading ? "Creating..." : "Create Project"}
            </button>
          </form>
        </div>
      </div>

      {/* SUCCESS MODAL */}
      {showModal && (
        <div style={modalBackdrop}>
          <div style={modalStyle}>
            <h3 className="fw-bold mb-2">Project Created 🎉</h3>
            <p>Your project has been successfully created.</p>

            <button
              className="btn btn-primary w-100 mt-3"
              onClick={handleModalClose}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
};

// ----------------------------------
// Reusable Stuff & Styles
// ----------------------------------

const FormGroup = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="mb-3">
    <label className="fw-semibold mb-1">{label}</label>
    {children}
  </div>
);

const cardStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.15)",
  borderRadius: "18px",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255,255,255,0.25)",
  maxWidth: "650px",
};

const inputStyle: React.CSSProperties = {
  borderRadius: "12px",
  border: "none",
  padding: "12px",
  backdropFilter: "blur(6px)",
  background: "rgba(255,255,255,0.85)",
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: "#4EA5D9",
  borderRadius: "12px",
  padding: "12px",
  fontWeight: 600,
  letterSpacing: "0.5px",
  border: "none",
  color: "white",
};

const modalBackdrop: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

const modalStyle: React.CSSProperties = {
  background: "white",
  color: "black",
  padding: "25px",
  borderRadius: "12px",
  width: "350px",
  textAlign: "center",
  boxShadow: "0 0 20px rgba(0,0,0,0.3)",
};

export default ProjectCreatePage;
