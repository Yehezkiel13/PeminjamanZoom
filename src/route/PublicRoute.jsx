// src/route/PublicRoute.jsx
import { Navigate, useLocation } from "react-router-dom";

function InlineLoader() {
  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      fontSize: 16,
      color: "#555"
    }}>
      Memuat data pengguna...
    </div>
  );
}

export default function PublicRoute({ children, isLoggedIn, role }) {
  const { search } = useLocation();
  const force = new URLSearchParams(search).get("force") === "1"; // paksa buka page publik

  // Saat masih loading role, tahan redirect KECUALI jika force=1
  if (isLoggedIn && role == null && !force) {
    return <InlineLoader />;
  }

  // Kalau sudah login dan TIDAK force, redirect ke tempatnya
  if (isLoggedIn && !force) {
    const target = role === "admin" ? "/admin/panel" : "/dashboard";
    return <Navigate to={target} replace />;
  }

  // Kalau belum login ATAU force=1 -> tampilkan halaman publik (login/landing)
  return children;
}
