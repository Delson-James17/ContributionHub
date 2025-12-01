import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { projectApi } from "../../api/projectApi";

export interface TimelineItem {
  id: string;
  action: string;
  description: string;
  user: string;
  date: string;
}

const TimelinePage = () => {
  const { projectId } = useParams();
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTimeline = useCallback(async () => {
    if (!projectId) return;

    try {
      const res = await projectApi.getTimeline(projectId);

      const timelineItems: TimelineItem[] = res.data.timeline.map((item) => ({
        id: item.id,
        action: item.type,              // backend "type"
        description: item.message,       // backend "message"
        user: "User #" + item.created_by,
        date: item.created_at
      }));

      setTimeline(timelineItems);
    } catch (err) {
      console.error("Failed to load timeline", err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadTimeline();
  }, [loadTimeline]);

  if (loading)
    return <p className="text-center mt-5 text-white">Loading history...</p>;

  return (
    <div style={pageStyle}>
      <div style={cardStyle} className="shadow-lg p-4">

        <h2 className="fw-bold text-center mb-4" style={{ letterSpacing: "1px" }}>
          Project Timeline
        </h2>

        {timeline.length === 0 && (
          <p className="text-center text-light opacity-75 mt-4">
            No activity yet.
          </p>
        )}

        <ul className="list-unstyled mt-4 position-relative">
          {timeline.map((item, index) => (
            <li
              key={item.id}
              className="d-flex align-items-start mb-4 position-relative"
              style={{ paddingLeft: "40px" }}
            >
              {index !== timeline.length - 1 && <div style={lineStyle}></div>}

              <div style={bulletStyle}></div>

              <div
                style={contentStyle}
                onMouseOver={(e) =>
                  (e.currentTarget.style.background = "rgba(255,255,255,0.20)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.background = "rgba(255,255,255,0.12)")
                }
              >
                <h5 className="fw-bold mb-1" style={{ color: "#6FC3F7" }}>
                  {item.action}
                </h5>

                {item.description && (
                  <p className="mb-2" style={{ opacity: 0.9 }}>
                    {item.description}
                  </p>
                )}

                <small style={{ opacity: 0.7 }}>
                  By <strong>{item.user}</strong> —{" "}
                  {new Date(item.date).toLocaleString()}
                </small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* ----------- Styles ----------- */

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  padding: "40px 20px",
  background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
  display: "flex",
  justifyContent: "center",
  color: "white",
};

const cardStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: "750px",
  borderRadius: "20px",
  background: "rgba(255,255,255,0.15)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255,255,255,0.25)",
};

const lineStyle: React.CSSProperties = {
  position: "absolute",
  left: "11px",
  top: "22px",
  width: "2px",
  height: "100%",
  background: "rgba(255,255,255,0.25)",
};

const bulletStyle: React.CSSProperties = {
  width: "15px",
  height: "15px",
  background: "#6FC3F7",
  borderRadius: "50%",
  position: "absolute",
  left: "4px",
  top: "3px",
  boxShadow: "0 0 10px rgba(111,195,247,0.8)",
};

const contentStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px 18px",
  borderRadius: "12px",
  background: "rgba(255,255,255,0.12)",
  transition: "0.3s",
};

export default TimelinePage;
