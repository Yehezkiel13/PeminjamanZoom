// src/layout/Header.jsx
export default function HeaderLayout({ toggleSidebar, handleLogout, title }) {
  return (
    <header className="bg-white shadow p-4 flex justify-between items-center">
      <div className="flex items-center">
        {/* Tombol Toggle Sidebar (selalu muncul) */}
        <button
          onClick={toggleSidebar}
          className="mr-4 text-black text-2xl font-bold focus:outline-none"
          aria-label="Toggle Sidebar"
        >
          ☰
        </button>
        <h1 className="text-xl font-bold text-black">
          {title || "Manajemen Peminjaman Zoom"}
        </h1>
      </div>

      <button
        onClick={handleLogout}
        className="bg-black text-white px-4 py-2 rounded-md"
      >
        Keluar
      </button>
    </header>
  );
}
