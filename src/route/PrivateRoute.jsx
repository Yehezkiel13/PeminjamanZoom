// src/route/PrivateRoute.jsx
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

export default function PrivateRoute({ children, isLoggedIn, role, allowedRoles }) {
  const location = useLocation();

  // Belum login -> kirim ke login, simpan dari mana asalnya
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Saat role belum ter-load, tampilkan loader (hindari blank / loop)
  if (role == null) return <InlineLoader />;

  // Jika role user tidak diizinkan, arahkan ke halaman sesuai rolenya
  if (Array.isArray(allowedRoles) && !allowedRoles.includes(role)) {
    const target = role === "admin" ? "/admin/panel" : "/dashboard";
    return <Navigate to={target} replace />;
  }

  // OK
  return children;
}
