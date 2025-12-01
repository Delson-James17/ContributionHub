import { useEffect, useState } from "react";
import type { Contribution } from "../../types/Contribution";
import { contributionApi } from "../../api/contributionApi";

export default function PendingContributionsPage() {
  const [list, setList] = useState<Contribution[]>([]);
  const [popup, setPopup] = useState<{ message: string } | null>(null);

  useEffect(() => {
    contributionApi.pending().then((res) => setList(res.data));
  }, []);

  const review = async (id: number, decision: "approved" | "rejected") => {
    await contributionApi.review(id, decision);

    // Remove the card
    setList((prev) => prev.filter((x) => x.id !== id));

    // Show popup
    setPopup({
      message:
        decision === "approved"
          ? "Contribution approved successfully!"
          : "Contribution rejected.",
    });
  };

  const closePopup = () => {
    setPopup(null);
  };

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
        <h1 className="fw-bold mb-4" style={{ letterSpacing: "1px" }}>
          Pending Contributions
        </h1>

        {list.length === 0 && (
          <p className="text-white-50">No pending contributions.</p>
        )}

        <div className="row g-4">
          {list.map((c) => (
            <div key={c.id} className="col-md-6 col-lg-4">
              <div
                className="p-4 shadow-lg"
                style={{
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "16px",
                }}
              >
                <h5 className="fw-semibold mb-2">
                  Contribution from User #{c.user_id}
                </h5>

                <p>
                  <strong>Amount:</strong> ₱{c.amount.toLocaleString()}
                </p>
                <p>
                  <strong>Date Paid:</strong> {c.date_paid}
                </p>

                <a
                  href={(c.proof_signed_url ?? c.proof_image_url) || undefined}
                  className="btn btn-sm btn-light mt-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Proof
                </a>

                <div className="mt-4 d-flex gap-3">
                  <button
                    className="btn px-4 py-2"
                    style={{
                      background: "#2ecc71",
                      color: "white",
                      borderRadius: "12px",
                      fontWeight: 600,
                    }}
                    onClick={() => review(c.id, "approved")}
                  >
                    Approve
                  </button>

                  <button
                    className="btn px-4 py-2"
                    style={{
                      background: "#e74c3c",
                      color: "white",
                      borderRadius: "12px",
                      fontWeight: 600,
                    }}
                    onClick={() => review(c.id, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🔥 Animated Popup */}
      {popup && (
        <div style={overlayStyle}>
          <div style={popupStyle} className="popup-animate">
            <h2 style={{ fontWeight: 700, color: "#0A2540" }}>✔ Success!</h2>
            <p style={{ color: "#333", marginTop: "10px" }}>{popup.message}</p>

            <button
              onClick={closePopup}
              style={{
                background: "#4EA5D9",
                color: "white",
                padding: "10px 25px",
                marginTop: "20px",
                border: "none",
                borderRadius: "10px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "0.25s",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "scale(1.05)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              Done
            </button>
          </div>

          {/* Animation Keyframes */}
          <style>{`
            .popup-animate {
              animation: fadeInScale 0.45s ease forwards;
            }
            @keyframes fadeInScale {
              0% { opacity: 0; transform: scale(0.7); }
              60% { opacity: 1; transform: scale(1.05); }
              100% { opacity: 1; transform: scale(1); }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}

/* Overlay + Popup Styles */

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.35)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
};

const popupStyle: React.CSSProperties = {
  background: "white",
  padding: "35px 28px",
  borderRadius: "18px",
  textAlign: "center",
  width: "90%",
  maxWidth: "380px",
  boxShadow: "0px 12px 28px rgba(0,0,0,0.25)",
};
