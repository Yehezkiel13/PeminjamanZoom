// src/layout/Sidebar.jsx
import { NavLink, useLocation } from "react-router-dom";
import { useMemo } from "react";

const menuItems = [
  { name: "Dashboard", path: "/admin/panel" }, // update path
  { name: "Registrasi Akun", path: "/register-akun" },
  { name: "Registrasi Instansi", path: "/register-instansi" },
];

export default function Sidebar({ isOpen, closeSidebar }) {
  const location = useLocation();

  const isAdminRoute = useMemo(
    () => /^\/(admin|register-akun|register-instansi|admin-page)/.test(location.pathname),
    [location.pathname]
  );

  if (!isAdminRoute) return null;

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-full w-64 bg-white shadow-md transform transition-all duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="p-6">
        {/* Tombol tutup sidebar (✕) sekarang selalu muncul */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-black">Menu Utama</h2>
          <button
            onClick={closeSidebar}
            className="text-black text-xl font-bold"
            aria-label="Tutup menu"
          >
            ✕
          </button>
        </div>
        <nav className="flex flex-col gap-4">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? "bg-black text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
