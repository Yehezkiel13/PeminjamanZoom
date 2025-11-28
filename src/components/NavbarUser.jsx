// src/components/NavbarUser.jsx
import { useUser } from "../contexts/UserContext";

export default function NavbarUser({ handleLogout }) {
  const { user } = useUser();

  return (
    <header className="w-full bg-white border-b px-6 py-4 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Kiri: Logo */}
        <h1 className="text-xl font-bold text-black">ZoomMuaraEnim</h1>

        {/* Kanan: Nama & Tombol Logout */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-800">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-full text-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
