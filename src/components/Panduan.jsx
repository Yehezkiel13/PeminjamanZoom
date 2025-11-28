// src/components/Panduan.jsx
export default function Panduan() {
  const steps = [
    "Buka website peminjaman ini di browser kamu.",
    "Klik tombol ‘Peminjaman’ atau formulir yang tersedia.",
    "Isi data seperti nama, tanggal peminjaman, dan durasi.",
    "Klik ‘Kirim’ untuk menyimpan permintaan peminjaman.",
    "Kamu akan menerima konfirmasi melalui email atau notifikasi sistem.",
  ];

  return (
    <div className="py-12 px-4 md:px-12 flex justify-center">
      <div className="bg-gray-100 p-8 rounded-2xl shadow-md w-full max-w-2xl">
        <h2 className="text-2xl font-semibold mb-8 text-center">
          Panduan Penggunaan Website
        </h2>
        <div className="space-y-6">
          {steps.map((step, index) => (
            <div key={index} className="flex items-start space-x-4 group">
              {/* Lingkaran Nomor */}
              <div
                className="w-8 h-8 rounded-full border-2 border-gray-300 text-gray-600 flex items-center justify-center font-medium 
                           group-hover:bg-black group-hover:text-white transition-colors duration-300"
              >
                {index + 1}
              </div>

              {/* Teks */}
              <p className="text-gray-700">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
