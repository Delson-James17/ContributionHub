import { useState } from "react";
import { uploadApi } from "../../api/uploadApi";
import { contributionApi } from "../../api/contributionApi";
import { useNavigate } from "react-router-dom";

export default function SubmitContributionPage() {
  const [amount, setAmount] = useState(0);
  const [datePaid, setDatePaid] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      setLoading(true);

      let storagePath = null;

      if (file) {
        const res = await uploadApi.upload(file);
        storagePath = res.data.storagePath;
      }

      await contributionApi.submit({
        amount,
        date_paid: datePaid,
        proof_image_url: storagePath,
      });

      setShowPopup(true); // SHOW POPUP
    } catch (err) {
      console.error(err);
      alert("Failed to submit contribution");
    } finally {
      setLoading(false);
    }
  };

  const closePopup = () => {
    setShowPopup(false);

    setTimeout(() => {
      navigate("/"); // Redirect home
    }, 200); // small delay so animation can play
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "60px 20px",
        background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
        color: "white",
        position: "relative",
      }}
    >
      <div
        className="mx-auto p-4 shadow-lg"
        style={{
          maxWidth: "480px",
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(12px)",
          borderRadius: "20px",
        }}
      >
        <h1 className="fw-bold mb-4">Submit Contribution</h1>

        <div className="mb-3">
          <label className="fw-semibold mb-1">Amount</label>
          <input
            type="number"
            className="form-control"
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </div>

        <div className="mb-3">
          <label className="fw-semibold mb-1">Date Paid</label>
          <input
            type="date"
            className="form-control"
            onChange={(e) => setDatePaid(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="fw-semibold mb-1">Upload Proof</label>
          <input
            type="file"
            accept="image/*,.pdf"
            className="form-control"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>

        <button
          disabled={loading}
          onClick={handleSubmit}
          className="btn w-100 mt-3"
          style={{
            background: "#4EA5D9",
            color: "white",
            fontWeight: 600,
            borderRadius: "12px",
            padding: "12px 0",
          }}
        >
          {loading ? "Submitting..." : "Submit Contribution"}
        </button>
      </div>

      {/* ANIMATED POPUP */}
      {showPopup && (
        <div style={overlayStyle}>
          <div style={popupStyle} className="popup-animate">
            <h2
              className="mb-3"
              style={{ fontWeight: "700", color: "#0A2540" }}
            >
              🎉 Contribution Submitted!
            </h2>

            <p style={{ fontSize: "1rem", color: "#333" }}>
              Your monthly contribution has been recorded successfully.
            </p>

            <button
              onClick={closePopup}
              style={{
                background: "#4EA5D9",
                color: "white",
                padding: "10px 22px",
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
        </div>
      )}

      {/* 🔥 Popup Animation CSS */}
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
  );
}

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
  animation: "fadeOverlay 0.35s ease",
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
