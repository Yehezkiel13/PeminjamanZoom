// src/components/UserRequestsTable.jsx
import { useMemo, useState } from "react";
import { useUser } from "../contexts/UserContext";

export default function UserRequestsTable({ onlyMine = true }) {
  const { requests } = useUser();
  const [statusFilter, setStatusFilter] = useState("Semua");

  // data dari Context (user biasa: miliknya; admin: semua)
  const mineFiltered = useMemo(() => requests || [], [requests, onlyMine]);

  // Pemetaan label UI <-> status DB
  const labelToDb = (label) => {
    if (label === "Proses") return "pending";
    if (label === "Selesai") return "approved";
    if (label === "Ditolak") return "rejected";
    return null;
  };
  const dbToLabel = (s) => {
    if (s === "pending") return "Proses";
    if (s === "approved") return "Selesai";
    if (s === "rejected") return "Ditolak";
    return s || "-";
  };

  const viewData = useMemo(() => {
    if (!mineFiltered?.length) return [];
    if (statusFilter === "Semua") return mineFiltered;
    const key = labelToDb(statusFilter);
    return mineFiltered.filter((r) => r.status === key);
  }, [mineFiltered, statusFilter]);

  return (
    <section className="bg-white shadow-lg rounded-2xl border border-gray-200 max-w-5xl mx-auto overflow-hidden">
      {/* Header + Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-bold text-gray-900">Tabel Permintaan</h3>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="Semua">Semua</option>
            <option value="Proses">Diproses</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Tabel */}
      <div className="max-h-[28rem] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
        <table className="table-auto w-full text-sm sm:text-base text-gray-700">
          <thead className="sticky top-0 z-10 bg-gray-100/95 backdrop-blur border-b border-gray-200">
            <tr className="text-left text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wider">
              <Th>Penanggung Jawab</Th>
              <Th className="min-w-[9.5rem] sm:min-w-[10.5rem]">WA</Th>
              <Th>Instansi</Th>
              <Th>Waktu Mulai</Th>
              <Th>Waktu Selesai</Th>
              <Th>Lokasi</Th>
              <Th>Alasan / Pesan Admin</Th>
              <Th>Status</Th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {viewData.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 sm:px-6 py-10 text-center text-gray-500">
                  Belum ada data peminjaman.
                </td>
              </tr>
            ) : (
              viewData.map((r, idx) => (
                <tr
                  key={r.id || idx}
                  className={`transition-colors hover:bg-gray-50 ${
                    idx % 2 ? "bg-white" : "bg-gray-50/50"
                  }`}
                >
                  <Td>{r.penanggungJawab || "-"}</Td>
                  <Td>{r.noWhatsapp || r.wa || "-"}</Td>
                  <Td>{r.instansi || "-"}</Td>
                  <Td>{formatWaktuGabungan(r.waktuMulai, r.tanggal, r.jamMulai)}</Td>
                  <Td>{formatWaktuGabungan(r.waktuSelesai, r.tanggalSelesai || r.tanggal, r.jamSelesai)}</Td>
                  <Td>{r.lokasi || "-"}</Td>
                  <Td className="align-top">
                    <AlasanBadge status={dbToLabel(r.status)} alasan={r.adminMessage || r.alasan} />
                  </Td>
                  <Td className="align-top">
                    <StatusBadge status={dbToLabel(r.status)} />
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Catatan */}
      <div className="px-4 sm:px-6 py-3 bg-gray-50 text-xs text-gray-500">
        * Kolom <b>Alasan / Pesan Admin</b> akan berisi alasan penolakan atau pesan saat disetujui.
      </div>
    </section>
  );
}

/* ===== Sub-komponen kecil ===== */
function Th({ children, className = "" }) {
  return <th className={`px-4 sm:px-6 py-3 ${className}`}>{children}</th>;
}
function Td({ children, className = "" }) {
  return (
    <td className={`px-4 sm:px-6 py-3 align-top whitespace-normal break-words ${className}`}>
      {children}
    </td>
  );
}

function StatusBadge({ status }) {
  const style =
    status === "Selesai"
      ? "bg-green-100 text-green-800"
      : status === "Ditolak"
      ? "bg-red-100 text-red-800"
      : "bg-blue-100 text-blue-800";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>
      {status || "-"}
    </span>
  );
}

function AlasanBadge({ status, alasan }) {
  if (status === "Ditolak") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 text-red-700 px-3 py-1 text-xs max-w-[18rem] sm:max-w-[22rem] whitespace-normal break-words">
        {alasan || "Tidak ada alasan"}
      </span>
    );
  }
  if (status === "Selesai") {
    return (
      <span className="inline-flex items-center rounded-full bg-green-50 text-green-700 px-3 py-1 text-xs max-w-[18rem] sm:max-w-[22rem] whitespace-normal break-words">
        {alasan ? `Pesan: ${alasan}` : "Disetujui"}
      </span>
    );
  }
  return <span className="text-gray-500 text-xs">Menunggu keputusan admin</span>;
}

/* ===== Helper Format Waktu ===== */
function formatWaktuGabungan(isoDateTime, tanggal, jam) {
  // Skema 1: ISO datetime (contoh: "2025-08-10T09:00")
  if (isoDateTime) {
    try {
      const dt = new Date(isoDateTime);
      return formatTanggalJam(dt);
    } catch {
      return String(isoDateTime);
    }
  }
  // Skema 2: tanggal (YYYY-MM-DD) + jam (HH:mm)
  if (tanggal) {
    try {
      const dt = new Date(`${tanggal}T${(jam || "00:00").replace(".", ":")}`);
      return formatTanggalJam(dt);
    } catch {
      return jam ? `${tanggal}, ${jam}` : String(tanggal);
    }
  }
  return "-";
}
function formatTanggalJam(dt) {
  if (!(dt instanceof Date) || isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, "0");
  const min = String(dt.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}.${min}`;
}
