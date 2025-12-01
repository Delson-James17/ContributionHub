import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";

interface Props {
  children: React.ReactNode;
}

const MainLayout: React.FC<Props> = ({ children }) => {
  const auth = useContext(AuthContext);

  if (!auth) return null;

  return (
    <div style={{ width: "100%", margin: 0, padding: 0 }}>
      <Navbar />

      {/* Full width container */}
      <main style={{ width: "100%", margin: 0, padding: 0 }}>
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
