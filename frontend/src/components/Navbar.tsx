import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  if (!auth) return null;

  const logout = async () => {
    await auth.logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        width: "100%",
        height: "65px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 40px",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 1000,
        background: "rgba(255, 255, 255, 0.12)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.15)",
      }}
    >
        {/* Brand */}
        <Link
          to={
            auth.user?.role === "manager"
              ? "/manager"
              : auth.user?.role === "contributor"
              ? "/contributors"
              : "/" // fallback if not logged in
          }
          style={{
            color: "#fff",
            fontWeight: "700",
            fontSize: "1.2rem",
            letterSpacing: ".6px",
            textDecoration: "none",
          }}
        >
          Tubiera Contribution Hub
        </Link>


      {/* Links */}
      <div style={{ display: "flex", gap: "28px" }}>
        {/* Role-specific menu items */}
        {auth.user?.role === "manager" && (
          <>
            <Link style={navLink} to="/projects/create">Create Project</Link>
            <Link style={navLink} to="/contributions/pending">
              Pending Contributions
            </Link>
          </>
        )}

        {auth.user?.role === "contributor" && (
          <>
            <Link style={navLink} to="/contributions/submit">
              Submit Contribution
            </Link>

            <Link style={navLink} to="/contributions/my">
              My Contributions
            </Link>
          </>
        )}

        {/* Shared menu */}
        <Link style={navLink} to="/projects">Projects</Link>
        <Link style={navLink} to="/wallet">Wallet</Link>
        <Link style={navLink} to="/notifications">Notifications</Link>
      </div>

      {/* User + Logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <span style={{ color: "#fff", fontWeight: 500 }}>
          Hello, <strong>{auth.user?.name}</strong>
        </span>

        <button
          onClick={logout}
          style={{
            background: "#4EA5D9",
            border: "none",
            padding: "7px 18px",
            borderRadius: "10px",
            color: "#fff",
            fontWeight: "600",
            cursor: "pointer",
            transition: "0.3s",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.background = "#6FC3F7")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.background = "#4EA5D9")
          }
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

const navLink: React.CSSProperties = {
  color: "#fff",
  textDecoration: "none",
  fontWeight: 500,
  opacity: 0.9,
  transition: "0.3s",
  fontSize: "1rem",
};

export default Navbar;
