import { useState, useContext, useEffect } from "react";
import type{ ChangeEvent } from "react";
import { AuthContext } from "../../context/AuthContext";

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  role: "manager" | "contributor";
};

const RegisterPage = () => {
  const auth = useContext(AuthContext);

  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    role: "contributor",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  // Handle field change
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Form submit
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await auth?.register(form);
      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    } catch (err: unknown) {
      let message = "Registration failed.";

      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as {
          response?: { data?: { message?: string } };
        };
        if (axiosErr.response?.data?.message) {
          message = axiosErr.response.data.message;
        }
      }

      setError(message);

      // Shake animation
      const btn = document.getElementById("register-btn");
      if (btn) {
        btn.classList.add("shake");
        setTimeout(() => btn.classList.remove("shake"), 400);
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto-hide messages
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Enter key submit
  useEffect(() => {
    const handleEnter = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const formElement = document.querySelector("form");
        if (formElement) formElement.requestSubmit();
      }
    };

    window.addEventListener("keydown", handleEnter);
    return () => window.removeEventListener("keydown", handleEnter);
  }, []);

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{
        width: "100vw",
        height: "100vh",
        background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
        padding: "20px",
      }}
    >
      <div
        className="card p-4 shadow-lg border-0"
        style={{
          width: "100%",
          maxWidth: "420px",
          borderRadius: "20px",
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(12px)",
          color: "#fff",
        }}
      >
        <h3
          className="text-center mb-4 fw-bold"
          style={{ letterSpacing: "1px" }}
        >
          Create Account
        </h3>

        {/* SUCCESS NOTIFICATION */}
        {success && (
          <div
            style={{
              background: "rgba(80, 200, 120, 0.25)",
              borderRadius: "12px",
              padding: "12px 14px",
              marginBottom: "15px",
              color: "#fff",
              border: "1px solid rgba(80, 200, 120, 0.4)",
              backdropFilter: "blur(10px)",
              animation: "slideDown 0.3s ease-out",
              boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            }}
          >
            {success}
          </div>
        )}

        {/* ERROR NOTIFICATION */}
        {error && (
          <div
            style={{
              background: "rgba(255, 80, 80, 0.25)",
              borderRadius: "12px",
              padding: "12px 14px",
              marginBottom: "15px",
              color: "#fff",
              border: "1px solid rgba(255, 80, 80, 0.4)",
              backdropFilter: "blur(10px)",
              animation: "slideDown 0.3s ease-out",
              boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          {/* Full Name */}
          <div className="mb-3">
            <label className="fw-semibold">Full Name</label>
            <input
              name="name"
              className="form-control"
              style={{
                borderRadius: "12px",
                padding: "10px 12px",
                border: "none",
              }}
              value={form.name}
              onChange={handleChange}
              type="text"
              placeholder="Your full name"
              required
            />
          </div>

          {/* Email */}
          <div className="mb-3">
            <label className="fw-semibold">Email Address</label>
            <input
              name="email"
              className="form-control"
              style={{
                borderRadius: "12px",
                padding: "10px 12px",
                border: "none",
              }}
              value={form.email}
              onChange={handleChange}
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="fw-semibold">Password</label>
            <input
              name="password"
              className="form-control"
              style={{
                borderRadius: "12px",
                padding: "10px 12px",
                border: "none",
              }}
              value={form.password}
              onChange={handleChange}
              type="password"
              placeholder="Create a password"
              required
            />
          </div>

          {/* Role */}
          <div className="mb-3">
            <label className="fw-semibold">Role</label>
            <select
              name="role"
              className="form-select"
              style={{
                borderRadius: "12px",
                padding: "10px 12px",
                border: "none",
              }}
              value={form.role}
              onChange={handleChange}
            >
              <option value="manager">Manager</option>
              <option value="contributor">Contributor</option>
            </select>
          </div>

          {/* Register Button */}
          <button
            id="register-btn"
            className="btn w-100 mt-2"
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: "#4EA5D9",
              borderRadius: "12px",
              padding: "10px",
              fontWeight: "600",
              letterSpacing: "0.5px",
              border: "none",
              transition: "0.3s",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = "#6FC3F7")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = "#4EA5D9")
            }
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p
          className="text-center mt-3"
          style={{ fontSize: "0.9rem", opacity: 0.8 }}
        >
          Already have an account?{" "}
          <a
            href="/login"
            style={{ color: "#6FC3F7", textDecoration: "none" }}
          >
            Login here
          </a>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
