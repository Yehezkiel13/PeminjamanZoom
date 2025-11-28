// src/pages/Peminjaman.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function Peminjaman() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);

  const [form, setForm] = useState({
    penanggungJawab: "",
    wa: "",
    alamatInstansi: "",
    tanggal: "",
    jamMulai: "",
    jamSelesai: "",
    lokasi: "",
    alasan: "",
    judul: "",
    instansi: "",
  });

  useEffect(() => {
    if (!user) navigate("/login");
    else if (!form.instansi && user?.instansi) {
      setForm((f) => ({ ...f, instansi: user.instansi }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toISOorNull = (tgl, jam) => {
    if (!tgl || !jam) return null;
    const dt = new Date(`${tgl}T${String(jam).replace(".", ":")}`);
    return isNaN(dt) ? null : dt.toISOString();
    // AdminDashboard punya fallback (tanggal+jam), tapi ISO bikin tampil & sortir lebih konsisten
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "requests"), {
        ...form,
        status: "pending",
        createdAt: serverTimestamp(),
        // tambahan field yang diperlukan
      });

      setShowSuccess(true);
      setForm({
        penanggungJawab: "",
        wa: "",
        alamatInstansi: "",
        tanggal: "",
        jamMulai: "",
        jamSelesai: "",
        lokasi: "",
        alasan: "",
        judul: "",
        instansi: user?.instansi || "",
      });
    } catch (err) {
      console.error(err);
      alert("Gagal mengirim permintaan. Coba lagi.");
    }
  };

  return (
    <div className="min-h-screen bg-white text-black px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Form Peminjaman Zoom</h1>

        {showSuccess && (
          <div className="mb-4 rounded-xl border p-4 bg-black text-white">
            Permintaan terkirim! Status awal: <b>pending</b>. Tunggu persetujuan admin.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="judul"
            placeholder="Judul Kegiatan"
            value={form.judul}
            onChange={handleChange}
            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              name="penanggungJawab"
              placeholder="Penanggung Jawab"
              value={form.penanggungJawab}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="text"
              name="wa"
              placeholder="No. WhatsApp"
              value={form.wa}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <input
            type="text"
            name="alamatInstansi"
            placeholder="Alamat Instansi"
            value={form.alamatInstansi}
            onChange={handleChange}
            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="date"
              name="tanggal"
              value={form.tanggal}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="time"
              name="jamMulai"
              value={form.jamMulai}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
            <input
              type="time"
              name="jamSelesai"
              value={form.jamSelesai}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <input
            type="text"
            name="lokasi"
            placeholder="Lokasi (Online/Offline)"
            value={form.lokasi}
            onChange={handleChange}
            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
            required
          />

          <textarea
            name="alasan"
            placeholder="Deskripsi / Alasan Peminjaman"
            value={form.alasan}
            onChange={handleChange}
            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
            rows={4}
            required
          />

          <input
            type="text"
            name="instansi"
            placeholder="Nama Instansi"
            value={form.instansi}
            onChange={handleChange}
            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-black text-white px-6 py-3 rounded-xl hover:opacity-90"
            >
              Kirim Permintaan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
