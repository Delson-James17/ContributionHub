import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const RoleRedirect = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth?.user) return;

    const role = auth.user.role;

    if (role === "manager") {
      navigate("/manager", { replace: true });
    } else if (role === "contributor") {
      navigate("/contributors", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, [auth?.user, navigate]);

  return null;
};

export default RoleRedirect;
