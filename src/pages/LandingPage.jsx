// src/pages/LandingPage.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f2f4f7] to-white flex items-center justify-center px-4">
      <div
        className={`max-w-2xl w-full p-10 bg-white rounded-3xl shadow-2xl text-center transition-all duration-700 ease-out transform ${
          showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          Selamat Datang 👋
        </h1>
        <p className="text-gray-600 text-lg md:text-xl mb-8">
          Kelola peminjaman Zoom dengan mudah dan cepat.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate("/login?force=1")}
            className="bg-black text-white px-6 py-3 rounded-full text-base font-medium hover:opacity-90 transition"
          >
            Mulai
          </button>
        </div>
      </div>
    </div>
  );
}
