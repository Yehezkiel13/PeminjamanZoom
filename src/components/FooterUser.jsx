// src/components/FooterUser.jsx
export default function FooterUser() {
  return (
    <footer className="bg-black text-white mt-12">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-10">
          
          {/* Info Dinas */}
          <div>
            <h3 className="text-lg font-bold mb-3">
              Dinas Komunikasi dan Informatika
            </h3>
            <p className="text-sm leading-relaxed text-gray-300">
              Jl. Ahmad Yani No.16, Ps. II Muara Enim<br />
              Kec. Muara Enim, Kabupaten Muara Enim,<br />
              Sumatera Selatan 31313
            </p>
            <p className="text-sm mt-3 flex items-center gap-2">
              <span className="text-red-400">📞</span>
              <span className="text-gray-200">(0734) 424690</span>
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h4 className="text-sm font-semibold mb-3">Navigasi</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/dashboard" className="text-gray-300 hover:text-white transition">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#riwayat" className="text-gray-300 hover:text-white transition">
                  Riwayat Permintaan
                </a>
              </li>
              <li>
                <a href="#panduan" className="text-gray-300 hover:text-white transition">
                  Panduan
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Garis Pembatas */}
        <div className="border-t border-gray-800 mt-8 pt-4 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Dinas Kominfo Kabupaten Muara Enim. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
