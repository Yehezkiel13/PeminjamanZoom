// src/route/Router.jsx
import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import PublicRoute from "./PublicRoute";
import PrivateRoute from "./PrivateRoute";

// Halaman umum
import LandingPage from "../pages/LandingPage";
import Login from "../pages/Login";
import FinishEmailLink from "../pages/FinishEmailLink"; // <-- IMPORT BARU
import RedirectHandler from "../pages/RedirectHandler";

// Halaman utama / admin
import MainLayout from "../layout/MainLayout";
import Home from "../pages/Home";
import FormPeminjaman from "../pages/Peminjaman";
import AdminDashboard from "../pages/AdminDashboard";
import RegisterInstansiPage from "../pages/RegisterInstansiPage";
import SignIn from "../pages/SignIn";

export default function RouterConfig({ isLoggedIn, role, handleLogin, handleLogout }) {
  return (
    <Routes>
      {/* Landing page SELALU bisa diakses */}
      <Route path="/" element={<LandingPage />} />

      {/* Public pages: login & finish email link */}
      <Route
        element={
          <PublicRoute role={role} isLoggedIn={isLoggedIn}>
            <Outlet />
          </PublicRoute>
        }
      >
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/finish-signin" element={<FinishEmailLink />} /> {/* <-- ROUTE BARU */}
      </Route>

      {/* Private pages untuk user */}
      <Route
        element={
          <PrivateRoute isLoggedIn={isLoggedIn} role={role} allowedRoles={["user"]}>
            <Outlet />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Home />} />
        <Route path="/peminjaman" element={<FormPeminjaman />} />
      </Route>

      {/* Public pages untuk admin */}
      <Route path="/admin/panel" element={<AdminDashboard />} />
      <Route path="/register-instansi" element={<RegisterInstansiPage />} />
      <Route path="/register-akun" element={<SignIn />} />

      {/* Lain-lain */}
      <Route path="/redirect" element={<RedirectHandler />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
