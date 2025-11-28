// src/pages/Home.jsx
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "../contexts/UserContext";

// UI
import NavbarUser from "../components/NavbarUser";
import Panduan from "../components/Panduan";
import SuccessCard from "../components/SuccessCard";
import UserRequestsTable from "../components/UserRequestsTable";
import FooterUser from "../components/FooterUser";

// Firestore untuk dropdown instansi
import { db } from "../lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    narahubung: "",
    telepon: "",
    instansi: "",
    waktuMulai: "",
    waktuSelesai: "",
    lokasi: "",
    alasan: "",
  });

  const { user, logout, requests, addRequest, isLoading: authLoading } = useUser();
  const navigate = useNavigate();

  // opsi instansi dari Firestore
  const [instansiOptions, setInstansiOptions] = useState([]);
  const [loadingInstansi, setLoadingInstansi] = useState(true);

  useEffect(() => {
    if (!user && !authLoading) navigate("/");
  }, [user, authLoading, navigate]);

  // Prefill instansi dari profil user (jika ada)
  useEffect(() => {
    if (user?.instansi && !formData.instansi) {
      setFormData((s) => ({ ...s, instansi: user.instansi }));
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadInstansi() {
    try {
      setLoadingInstansi(true);
      // Ambil semua instansi dan urutkan nama ASC
      const q = query(collection(db, "instansi"), orderBy("nama", "asc"));
      const snap = await getDocs(q);
      setInstansiOptions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error("Gagal memuat instansi:", e);
      setInstansiOptions([]);
    } finally {
      setLoadingInstansi(false);
    }
  }

  // Muat instansi HANYA setelah auth siap (menghindari query prematur)
  useEffect(() => {
    if (!authLoading && user) loadInstansi();
  }, [authLoading, user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleForm = () => setShowForm((prev) => !prev);
  const handleChange = (e) =>
    setFormData((s) => ({ ...s, [e.target.name]: e.target.value }));

  // pecah nilai dari input "datetime-local" -> "YYYY-MM-DD" dan "HH:MM"
  const splitDateTime = (dt) => {
    if (!dt || !dt.includes("T")) return { date: "", time: "" };
    const [date, time] = dt.split("T");
    return { date, time: (time || "").slice(0, 5) };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { date: tMulai, time: jMulai } = splitDateTime(formData.waktuMulai);
    const { date: tSelesai, time: jSelesai } = splitDateTime(formData.waktuSelesai);

    try {
      await addRequest({
        penanggungJawab: formData.narahubung,
        wa: formData.telepon,
        instansi: formData.instansi,
        instansiNama: formData.instansi, // kompatibel dengan tabel admin
        waktuMulai: formData.waktuMulai,
        waktuSelesai: formData.waktuSelesai,
        tanggal: tMulai,
        jamMulai: jMulai,
        tanggalSelesai: tSelesai,
        jamSelesai: jSelesai,
        lokasi: formData.lokasi,
        alasan: formData.alasan,
        judul: "",
        createdBy: user?.name || user?.username || user?.email || "",
        email: user?.email || "",
      });

      setSuccess(true);
      setFormData({
        narahubung: "",
        telepon: "",
        instansi: user?.instansi || "",
        waktuMulai: "",
        waktuSelesai: "",
        lokasi: "",
        alasan: "",
      });
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      alert("Gagal mengirim permintaan. Coba lagi.");
    }
  };

  // Ringkasan: turunkan dari data `requests` (milik user saat ini)
  const metrics = useMemo(() => {
    const list = requests || [];
    const selesai = list.filter((r) => r.status === "approved").length;
    const unikUser = new Set(
      list.map((r) => r.wa || r.noWhatsapp || r.telepon || r.createdBy || r.userId)
    ).size;
    const belumAcc = list.filter((r) => r.status === "pending").length;
    return { selesai, unikUser, belumAcc };
  }, [requests]);

  return (
    <div className="bg-white text-gray-800 min-h-screen flex flex-col">
      <NavbarUser handleLogout={logout} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-gradient-to-br from-black to-gray-900 text-white py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              Layanan Peminjaman Zoom
            </h1>
            <p className="text-lg md:text-xl text-gray-300">
              Ajukan permintaan Zoom untuk keperluan akademik maupun organisasi.
            </p>
          </div>
        </section>

        {/* Ringkasan */}
        <section className="py-16 px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {[
              { label: "Permintaan Selesai", value: metrics.selesai },
              { label: "Total Pengguna", value: metrics.unikUser },
              { label: "Belum di-ACC", value: metrics.belumAcc },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-gray-100 p-6 rounded-2xl shadow hover:shadow-lg transition"
              >
                <h3 className="text-3xl font-bold text-black">{item.value}</h3>
                <p className="text-sm text-gray-500 mt-2">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={toggleForm}
              className="bg-black hover:bg-gray-800 text-white px-8 py-3 rounded-full text-lg font-semibold transition"
            >
              {showForm ? "Tutup Formulir" : "Ajukan Peminjaman"}
            </button>
          </div>
        </section>

        {/* Form peminjaman */}
        <AnimatePresence>
          {showForm && (
            <motion.section
              className="py-12 px-6"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.4 }}
            >
              <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-xl shadow p-8 space-y-4">
                <h2 className="text-2xl font-bold text-center text-gray-900 mb-4">
                  Formulir Peminjaman Zoom
                </h2>

                {success && <SuccessCard />}

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <Input
                    label="Nama Penanggung Jawab"
                    name="narahubung"
                    placeholder="Contoh: Budi Santoso"
                    value={formData.narahubung}
                    onChange={handleChange}
                  />
                  <Input
                    label="Nomor WhatsApp Aktif"
                    name="telepon"
                    placeholder="Contoh: 081234567890"
                    value={formData.telepon}
                    onChange={handleChange}
                  />

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Asal Instansi
                    </label>
                    <select
                      name="instansi"
                      value={formData.instansi}
                      onChange={handleChange}
                      required
                      disabled={loadingInstansi}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="">
                        {loadingInstansi
                          ? "Memuat instansi..."
                          : instansiOptions.length
                          ? "Pilih instansi"
                          : "Belum ada instansi terdaftar"}
                      </option>
                      {instansiOptions.map((it) => (
                        <option key={it.id} value={it.nama}>
                          {it.nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Input
                    label="Waktu Mulai Peminjaman"
                    name="waktuMulai"
                    type="datetime-local"
                    value={formData.waktuMulai}
                    onChange={handleChange}
                  />
                  <Input
                    label="Waktu Selesai Peminjaman"
                    name="waktuSelesai"
                    type="datetime-local"
                    value={formData.waktuSelesai}
                    onChange={handleChange}
                  />
                  <Input
                    label="Lokasi Kegiatan"
                    name="lokasi"
                    placeholder="Contoh: Ruang Rapat Lt. 3"
                    value={formData.lokasi}
                    onChange={handleChange}
                  />

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Alasan atau Keterangan Tambahan
                    </label>
                    <textarea
                      name="alasan"
                      placeholder="Contoh: Rapat koordinasi bersama mitra."
                      value={formData.alasan}
                      onChange={handleChange}
                      rows={3}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-black text-white py-3 rounded-xl hover:opacity-90 transition font-semibold"
                  >
                    Kirim Permintaan
                  </button>
                </form>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Riwayat Permintaan */}
        <div id="riwayat" className="max-w-7xl mx-auto px-6 pb-16">
          <UserRequestsTable onlyMine />
        </div>

        {/* Panduan */}
        <div id="panduan" className="max-w-4xl mx-auto my-16 px-6">
          <Panduan />
        </div>
      </main>

      <FooterUser />
    </div>
  );
}

/* ===== Komponen kecil untuk input agar rapi ===== */
function Input({ label, name, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
      />
    </div>
  );
}
