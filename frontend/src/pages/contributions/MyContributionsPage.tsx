import { useEffect, useState } from "react";
import type { Contribution } from "../../types/Contribution";
import { contributionApi } from "../../api/contributionApi";

export default function MyContributionsPage() {
  const [list, setList] = useState<Contribution[]>([]);

  useEffect(() => {
    contributionApi.my().then((res) => setList(res.data));
  }, []);

  // Helper: TS-safe URL (string | undefined)
  const safeUrl = (url: string | null | undefined): string | undefined =>
    url ?? undefined;

  // Helper: Detect PDF
  const isPDF = (url: string | null | undefined): boolean =>
    !!url && url.toLowerCase().endsWith(".pdf");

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
          My Contributions
        </h1>

        {list.length === 0 && (
          <p className="text-white-50">No contributions yet.</p>
        )}

        <div className="row g-4">
          {list.map((c) => {
            const url = safeUrl(c.proof_signed_url ?? c.proof_image_url);

            return (
              <div key={c.id} className="col-md-6 col-lg-4">
                <div
                  className="p-4 shadow-lg"
                  style={{
                    background: "rgba(255, 255, 255, 0.15)",
                    backdropFilter: "blur(10px)",
                    borderRadius: "16px",
                    transition: "0.3s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "translateY(-5px)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "translateY(0px)")
                  }
                >
                  <h5 className="fw-semibold mb-2">Contribution #{c.id}</h5>

                  <p className="mb-1">
                    <strong>Amount: </strong>
                    <span className="fw-bold">
                      ₱{c.amount.toLocaleString()}
                    </span>
                  </p>

                  <p className="mb-1">
                    <strong>Date: </strong>{" "}
                    {new Date(c.date_paid).toDateString()}
                  </p>

                  <p className="mb-1">
                    <strong>Status: </strong>{" "}
                    <span
                      className={
                        c.status === "approved"
                          ? "text-success"
                          : c.status === "pending"
                          ? "text-warning"
                          : "text-danger"
                      }
                    >
                      {c.status.toUpperCase()}
                    </span>
                  </p>

                  {/* View Proof */}
                  {url && (
                    <>
                      {isPDF(url) ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-light mt-3 w-100 fw-semibold"
                          style={{ borderRadius: "10px" }}
                        >
                          📄 View PDF Proof
                        </a>
                      ) : (
                        <img
                          src={url}
                          alt="Proof"
                          className="mt-3 w-100 rounded shadow"
                          style={{
                            borderRadius: "10px",
                            maxHeight: "250px",
                            objectFit: "cover",
                          }}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
