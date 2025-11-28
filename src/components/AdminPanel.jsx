import { useUser } from "../contexts/UserContext";
import { useMemo, useState } from "react";

// Compact Admin Panel (tanpa localStorage, status sinkron: pending|approved|rejected)
export default function AdminPanel() {
  const { requests, updateRequestStatus } = useUser();

  // filter UI: Semua | Proses | Selesai | Ditolak
  const [filter, setFilter] = useState("Semua");

  // modal alasan per-baris
  const [dialog, setDialog] = useState({
    open: false,
    id: null,
    action: null, // 'approved' | 'rejected'
    alasan: "",
    busy: false,
  });

  // ringkasan (pakai status konsisten)
  const totalDiproses = (requests || []).filter((r) => r.status === "pending").length;
  const totalSelesai  = (requests || []).filter((r) => r.status === "approved").length;
  const totalDitolak  = (requests || []).filter((r) => r.status === "rejected").length;

  // filter tampilan
  const view = useMemo(() => {
    const list = requests || [];
    if (filter === "Semua")   return list;
    if (filter === "Proses")  return list.filter((r) => r.status === "pending");
    if (filter === "Selesai") return list.filter((r) => r.status === "approved");
    if (filter === "Ditolak") return list.filter((r) => r.status === "rejected");
    return list;
  }, [requests, filter]);

  // modal helpers
  const openDialog = (id, action) => setDialog({ open: true, id, action, alasan: "", busy: false });
  const closeDialog = () => setDialog({ open: false, id: null, action: null, alasan: "", busy: false });
  const confirmDialog = async () => {
    if (!dialog.id || !dialog.action) return;
    try {
      setDialog((s) => ({ ...s, busy: true }));
      await updateRequestStatus(dialog.id, dialog.action, dialog.alasan || "");
      closeDialog();
    } catch (e) {
      console.error(e);
      setDialog((s) => ({ ...s, busy: false }));
      alert("Gagal menyimpan. Coba lagi.");
    }
  };

  return (
    <div className="px-4 py-6">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Dashboard Admin</h2>
            <p className="text-sm text-gray-500">Kelola permintaan peminjaman Zoom dari pengguna.</p>
          </div>

          <div className="flex items-center gap-6">
            <Stats title="Diproses" count={totalDiproses} />
            <Stats title="Selesai"  count={totalSelesai} />
            <Stats title="Ditolak"  count={totalDitolak} />
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-600">Filter:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option>Semua</option>
                <option>Proses</option>
                <option>Selesai</option>
                <option>Ditolak</option>
              </select>
            </div>
          </div>
        </header>

        {/* Tabel compact */}
        <div className="overflow-x-auto rounded-2xl border shadow-sm">
          <table className="min-w-full text-sm text-gray-800">
            <thead className="bg-black text-white">
              <tr className="text-left">
                <Th className="min-w-[12rem]">Penanggung Jawab</Th>
                <Th className="min-w-[9rem]">WA</Th>
                <Th>Instansi</Th>
                <Th className="min-w-[11rem]">Waktu Mulai</Th>
                <Th className="min-w-[11rem]">Waktu Selesai</Th>
                <Th>Lokasi</Th>
                <Th className="min-w-[14rem]">Alasan Pemohon</Th>
                <Th className="min-w-[14rem]">Pesan Admin</Th>
                <Th>Status</Th>
                <Th className="w-[170px]">Aksi</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {view.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-10">
                    <EmptyState />
                  </td>
                </tr>
              ) : (
                view.map((req, idx) => (
                  <tr
                    key={req.id || idx}
                    className={`${idx % 2 ? "bg-white" : "bg-gray-50/70"} transition-colors hover:bg-gray-100/70`}
                  >
                    <Td className="font-medium">{req.penanggungJawab || "-"}</Td>
                    <Td>{req.noWhatsapp || req.wa || "-"}</Td>
                    <Td>{req.instansi || "-"}</Td>

                    {/* waktu: pakai ISO dari datetime-local jika ada, fallback tanggal + jam */}
                    <Td>{formatWaktu(req.waktuMulai, req.tanggal, req.jamMulai)}</Td>
                    <Td>{formatWaktu(req.waktuSelesai, req.tanggalSelesai || req.tanggal, req.jamSelesai)}</Td>

                    <Td>{req.lokasi || "-"}</Td>
                    <Td><div className="max-w-[34ch] break-words">{req.alasan || "-"}</div></Td>
                    <Td><div className="max-w-[34ch] break-words">{req.adminMessage || <span className="text-gray-400">—</span>}</div></Td>

                    <Td><StatusBadge status={req.status} /></Td>

                    <Td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openDialog(req.id, "approved")}
                          className="rounded-xl bg-black px-3 py-1.5 text-white transition hover:opacity-90"
                          title="Setujui"
                        >
                          Setujui
                        </button>
                        <button
                          onClick={() => openDialog(req.id, "rejected")}
                          className="rounded-xl border px-3 py-1.5 transition hover:bg-gray-100"
                          title="Tolak"
                        >
                          Tolak
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="border-t px-4 py-3 text-xs text-gray-500">
            Catatan: aksi akan menulis field <code>status</code> dan <code>adminMessage</code> pada dokumen.
          </div>
        </div>
      </div>

      {/* Modal alasan */}
      {dialog.open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeDialog} />
          <div className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white shadow-lg p-5">
            <h3 className="text-lg font-semibold">
              {dialog.action === "approved" ? "Setujui Permintaan" : "Tolak Permintaan"}
            </h3>
            <p className="mt-1 text-sm text-gray-600">Tambahkan pesan singkat (opsional) untuk pemohon.</p>
            <textarea
              value={dialog.alasan}
              onChange={(e) => setDialog((s) => ({ ...s, alasan: e.target.value }))}
              className="mt-3 w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              rows={3}
              placeholder={
                dialog.action === "approved"
                  ? "Contoh: Jadwal tersedia. Silakan cek email untuk detail."
                  : "Contoh: Jadwal penuh pada rentang waktu tersebut."
              }
            />
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={closeDialog}
                disabled={dialog.busy}
                className="rounded-xl border px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={confirmDialog}
                disabled={dialog.busy}
                className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50"
              >
                {dialog.busy ? "Menyimpan..." : dialog.action === "approved" ? "Setujui" : "Tolak"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------- sub-komponen kecil ------- */
function Stats({ title, count }) {
  return (
    <div className="rounded-2xl border px-4 py-2 text-center">
      <div className="text-xs text-gray-500">{title}</div>
      <div className="text-lg font-semibold">{count}</div>
    </div>
  );
}

function Th({ children, className = "" }) {
  return <th className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider ${className}`}>{children}</th>;
}
function Td({ children, className = "" }) {
  return <td className={`px-4 py-2 align-top ${className}`}>{children}</td>;
}

function StatusBadge({ status }) {
  const label =
    status === "pending" ? "Proses" : status === "approved" ? "Selesai" : status === "rejected" ? "Ditolak" : "-";
  const style =
    status === "approved"
      ? "bg-gray-900 text-white"
      : status === "rejected"
      ? "bg-gray-200 text-gray-800 border"
      : "bg-white text-gray-800 border";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}

/* ------- helper waktu ------- */
function formatWaktu(isoDateTime, tanggal, jam) {
  if (isoDateTime) {
    const dt = new Date(isoDateTime);
    if (!isNaN(dt)) return fmt(dt);
  }
  if (tanggal) {
    const dt = new Date(`${tanggal}T${(jam || "00:00").replace(".", ":")}`);
    if (!isNaN(dt)) return fmt(dt);
    return jam ? `${tanggal}, ${jam}` : String(tanggal);
  }
  return "-";
}
function fmt(dt) {
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, "0");
  const min = String(dt.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}.${min}`;
}
