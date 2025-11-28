// src/pages/RedirectHandler.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

/**
 * Komponen kecil untuk mengarahkan user setelah login:
 * admin -> /admin/panel, user -> /dashboard
 */
export default function RedirectHandler() {
  const { user, role } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return navigate("/login");
    navigate(role === "admin" ? "/admin/panel" : "/dashboard");
  }, [user, role, navigate]);

  return null;
}
