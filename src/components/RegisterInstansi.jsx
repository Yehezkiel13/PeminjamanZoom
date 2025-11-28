// src/components/RegisterInstansi.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../lib/firebase";
import {
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";

export default function RegisterInstansi() {
  const [instansi, setInstansi] = useState({ nama: "", alamat: "" });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setInstansi({ ...instansi, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nama = instansi.nama.trim();
    const alamat = instansi.alamat.trim();
    if (!nama || !alamat) {
      alert("Mohon lengkapi Nama Instansi dan Alamat Instansi.");
      return;
    }

    try {
      setBusy(true);

      // Cegah duplikasi nama (case-insensitive)
      const qDup = query(
        collection(db, "instansi"),
        where("namaLower", "==", nama.toLowerCase())
      );
      const dup = await getDocs(qDup);
      if (!dup.empty) {
        alert("Nama instansi sudah terdaftar.");
        setBusy(false);
        return;
      }

      await addDoc(collection(db, "instansi"), {
        nama,
        alamat,
        aktif: true,                 // agar muncul di dropdown user/SignIn
        namaLower: nama.toLowerCase(),
        createdAt: serverTimestamp(),
      });

      alert("Instansi berhasil didaftarkan.");
      navigate("/admin/panel"); // balik ke panel admin
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan instansi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block mb-1 font-medium">Nama Instansi</label>
        <input
          type="text"
          name="nama"
          value={instansi.nama}
          onChange={handleChange}
          className="w-full border px-4 py-2 rounded-lg"
          placeholder="Contoh: Dinas Pendidikan"
          required
        />
      </div>

      <div>
        <label className="block mb-1 font-medium">Alamat Instansi</label>
        <input
          type="text"
          name="alamat"
          value={instansi.alamat}
          onChange={handleChange}
          className="w-full border px-4 py-2 rounded-lg"
          placeholder="Contoh: Jl. Merdeka No. 123"
          required
        />
      </div>

      <div className="text-center">
        <button
          type="submit"
          disabled={busy}
          className="bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition disabled:opacity-60"
        >
          {busy ? "Menyimpan..." : "Simpan Instansi"}
        </button>
      </div>
    </form>
  );
}
