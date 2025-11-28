// src/layout/MainLayout.jsx
import { useState } from "react";
import HeaderLayout from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

export default function MainLayout({ children, handleLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div
      className={`flex min-h-screen bg-gray-100 relative overflow-x-hidden ${
        // cegah scroll konten saat sidebar terbuka
        sidebarOpen ? "max-h-screen overflow-hidden" : ""
      }`}
    >
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        closeSidebar={closeSidebar}
      />

      {/* Overlay: transparan + blur (bukan hitam pekat) */}
      {sidebarOpen && (
        <div
          onClick={closeSidebar}
          className="
            fixed inset-0 z-30
            bg-white/30           /* lapisan putih transparan */
            backdrop-blur-sm      /* efek blur - bisa diganti md/lg */
            transition-opacity duration-200
          "
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <HeaderLayout toggleSidebar={toggleSidebar} handleLogout={handleLogout} />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
