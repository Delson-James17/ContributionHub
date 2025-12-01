import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  // -------------------------------
  // SUBMIT HANDLER WITH ROLE-REDIRECT
  // -------------------------------
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      const user = await auth?.login(email, password); // login returns the user

      if (!user) return;

      // 🔥 ROLE-BASED REDIRECT
      if (user.role === "manager") {
        navigate("/manager");
      } else if (user.role === "contributor") {
        navigate("/contributors");
      } else {
        navigate("/");
      }
    } catch (err: unknown) {
      let message = "Incorrect email or password";

      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as {
          response?: { data?: { message?: string } };
        };

        if (axiosErr.response?.data?.message) {
          message = axiosErr.response.data.message;
        }
      }

      setError(message);

      const btn = document.getElementById("login-btn");
      if (btn) {
        btn.classList.add("shake");
        setTimeout(() => btn.classList.remove("shake"), 400);
      }
    }
  };

  // Auto-hide error after 3 sec
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Allow Enter key to submit globally
  useEffect(() => {
    const handleEnter = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const form = document.querySelector("form");
        if (form) form.requestSubmit();
      }
    };

    window.addEventListener("keydown", handleEnter);
    return () => window.removeEventListener("keydown", handleEnter);
  }, []);

  // -------------------------------
  // UI
  // -------------------------------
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
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(12px)",
          color: "#fff",
        }}
      >
        <h3 className="text-center mb-4 fw-bold" style={{ letterSpacing: "1px" }}>
          Welcome Back
        </h3>

        {/* ❗ Aesthetic Error Box */}
        {error && (
          <div
            className="error-alert"
            style={{
              background: "rgba(255, 80, 80, 0.25)",
              borderRadius: "12px",
              padding: "12px 14px",
              marginBottom: "15px",
              color: "#fff",
              fontWeight: 500,
              fontSize: "0.9rem",
              border: "1px solid rgba(255, 80, 80, 0.4)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
              animation: "slideDown 0.3s ease-out",
              backdropFilter: "blur(10px)",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="fw-semibold">Email Address</label>
            <input
              className="form-control"
              style={{
                borderRadius: "12px",
                padding: "10px 12px",
                border: "none",
              }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="fw-semibold">Password</label>
            <input
              className="form-control"
              style={{
                borderRadius: "12px",
                padding: "10px 12px",
                border: "none",
              }}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            id="login-btn"
            className="btn w-100 mt-2"
            type="submit"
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
            Login
          </button>
        </form>

        <p className="text-center mt-3" style={{ fontSize: "0.9rem", opacity: 0.8 }}>
          Don't have an account?{" "}
          <a href="/register" style={{ color: "#6FC3F7", textDecoration: "none" }}>
            Register here
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
