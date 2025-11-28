// src/pages/AdminDashboard.jsx
import { useMemo, useState } from "react";
import { useUser } from "../contexts/UserContext";
import MainLayout from "../layout/MainLayout"; // tambahkan import

export default function AdminDashboard() {
  const { requests, updateRequestStatus, isLoading: loadingFromCtx } = useUser();

  const [filterStatus, setFilterStatus] = useState("Semua");
  const [dialog, setDialog] = useState({
    open: false,
    id: null,
    action: null, // 'approved' | 'rejected'
    alasan: "",
    busy: false,
  });

  const isLoading = !!loadingFromCtx;

  // Normalisasi label status untuk filter
  const toLabel = (s) =>
    s === "pending" ? "Proses" : s === "approved" ? "Selesai" : s === "rejected" ? "Ditolak" : "Semua";

  // Data terfilter
  const data = useMemo(() => {
    const list = Array.isArray(requests) ? requests : [];
    if (filterStatus === "Semua") return list;
    return list.filter((r) => toLabel(r.status) === filterStatus);
  }, [requests, filterStatus]);

  // Modal alasan
  const openDialog = (id, action) =>
    setDialog({ open: true, id, action, alasan: "", busy: false });
  const closeDialog = () =>
    setDialog((s) => ({ ...s, open: false, id: null, action: null, alasan: "", busy: false }));

  const confirmDialog = async () => {
    if (!dialog.id || !dialog.action) return;
    try {
      setDialog((s) => ({ ...s, busy: true }));
      await updateRequestStatus(dialog.id, dialog.action, dialog.alasan || "");
      closeDialog();
    } catch (e) {
      console.error(e);
      setDialog((s) => ({ ...s, busy: false }));
      alert("Gagal memperbarui status. Coba lagi.");
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-white text-black px-4 py-8">
        <div className="mx-auto w-full max-w-7xl">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Panel Admin</h1>
              <p className="mt-1 text-sm text-gray-500">
                Kelola permintaan peminjaman Zoom dengan mudah. Gunakan filter untuk meninjau data.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-600">Filter</label>
              <select
                className="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option>Semua</option>
                <option>Proses</option>
                <option>Selesai</option>
                <option>Ditolak</option>
              </select>
            </div>
          </div>

          {/* MOBILE: Cards */}
          <div className="md:hidden space-y-3">
            {isLoading && (
              <div className="rounded-2xl border p-4">
                <SkeletonRows />
              </div>
            )}

            {!isLoading && data.length === 0 && (
              <div className="rounded-2xl border p-6">
                <EmptyState />
              </div>
            )}

            {!isLoading &&
              data.map((r) => (
                <div key={r.id} className="rounded-2xl border p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{r.penanggungJawab || r.namaPemohon || "-"}</div>
                      {r.instansi && <div className="text-sm text-gray-600">{r.instansi}</div>}
                    </div>
                    <StatusBadge status={r.status} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <Info label="WA" value={r.wa || r.noWhatsapp || "-"} />
                    <Info label="Lokasi" value={r.lokasi || "-"} />
                    <Info label="Mulai" value={formatWaktu(r.waktuMulai, r.tanggal, r.jamMulai)} />
                    <Info label="Selesai" value={formatWaktu(r.waktuSelesai, r.tanggalSelesai || r.tanggal, r.jamSelesai)} />
                  </div>

                  {r.alasan ? (
                    <div className="mt-3 text-sm">
                      <div className="text-gray-500">Alasan Pemohon</div>
                      <div className="whitespace-normal break-words">{r.alasan}</div>
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => openDialog(r.id, "approved")}
                      className="rounded-xl bg-black px-3 py-2 text-white transition hover:opacity-90"
                    >
                      Setujui
                    </button>
                    <button
                      onClick={() => openDialog(r.id, "rejected")}
                      className="rounded-xl border px-3 py-2 transition hover:bg-gray-100"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {/* DESKTOP: Table */}
          <div className="hidden md:block">
            <div className="rounded-2xl border shadow-sm overflow-hidden">
              <div className="overflow-x-hidden">
                <table className="table-auto w-full text-sm text-gray-800">
                  <thead className="sticky top-0 z-10 bg-gray-900 text-white">
                    <tr className="text-left">
                      <Th className="w-[16%]">Penanggung Jawab</Th>
                      <Th className="w-[10%]">WA</Th>
                      <Th className="w-[12%]">Instansi</Th>
                      <Th className="w-[12%]">Waktu Mulai</Th>
                      <Th className="w-[12%]">Waktu Selesai</Th>
                      <Th className="w-[10%]">Lokasi</Th>
                      <Th className="w-[14%]">Alasan Pemohon</Th>
                      <Th className="w-[14%]">Pesan Admin</Th>
                      <Th className="w-[6%]">Status</Th>
                      <Th className="w-[12%]">Aksi</Th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {/* Loading */}
                    {isLoading && (
                      <tr>
                        <td colSpan={10} className="p-6">
                          <SkeletonRows />
                        </td>
                      </tr>
                    )}

                    {/* Empty */}
                    {!isLoading && data.length === 0 && (
                      <tr>
                        <td colSpan={10} className="p-10">
                          <EmptyState />
                        </td>
                      </tr>
                    )}

                    {/* Rows */}
                    {!isLoading &&
                      data.map((r, idx) => (
                        <tr
                          key={r.id}
                          className={`${idx % 2 ? "bg-white" : "bg-gray-50/70"} transition-colors hover:bg-gray-100/70`}
                        >
                          <Td className="font-medium">
                            <div>{r.penanggungJawab || r.namaPemohon || "-"}</div>
                            {r.email && <div className="text-gray-600">{r.email}</div>}
                          </Td>
                          <Td>{r.wa || r.noWhatsapp || "-"}</Td>
                          <Td>{r.instansi || "-"}</Td>

                          {/* Waktu Mulai / Selesai */}
                          <Td>{formatWaktu(r.waktuMulai, r.tanggal, r.jamMulai)}</Td>
                          <Td>{formatWaktu(r.waktuSelesai, r.tanggalSelesai || r.tanggal, r.jamSelesai)}</Td>

                          <Td>{r.lokasi || "-"}</Td>
                          <Td className="max-w-[34ch]">
                            <div className="whitespace-normal break-words">{r.alasan || "-"}</div>
                          </Td>
                          <Td className="max-w-[34ch]">
                            <div className="whitespace-normal break-words">
                              {r.adminMessage || <span className="text-gray-400">—</span>}
                            </div>
                          </Td>

                          <Td>
                            <StatusBadge status={r.status} />
                          </Td>

                          <Td>
                            <div className="flex flex-col lg:flex-row gap-2">
                              <button
                                onClick={() => openDialog(r.id, "approved")}
                                className="rounded-xl bg-black px-3 py-1.5 text-white transition hover:opacity-90"
                                title="Setujui"
                              >
                                Setujui
                              </button>
                              <button
                                onClick={() => openDialog(r.id, "rejected")}
                                className="rounded-xl border px-3 py-1.5 transition hover:bg-gray-100"
                                title="Tolak"
                              >
                                Tolak
                              </button>
                            </div>
                          </Td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Footer note */}
              <div className="border-t px-4 py-3 text-xs text-gray-500">
                Catatan: aksi akan menulis field <code>status</code> dan <code>adminMessage</code> pada dokumen.
              </div>
            </div>
          </div>
        </div>

        {/* Modal alasan admin */}
        <ReasonDialog
          open={dialog.open}
          action={dialog.action}
          alasan={dialog.alasan}
          busy={dialog.busy}
          onChangeAlasan={(v) => setDialog((s) => ({ ...s, alasan: v }))}
          onClose={closeDialog}
          onConfirm={confirmDialog}
        />
      </div>
    </MainLayout>
  );
}

/* ---------- Sub-komponen kecil ---------- */
function Th({ children, className = "" }) {
  return (
    <th className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider ${className}`}>{children}</th>
  );
}
function Td({ children, className = "" }) {
  return (
    <td className={`px-4 py-3 align-top whitespace-normal break-words ${className}`}>
      {children}
    </td>
  );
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

function Info({ label, value }) {
  return (
    <div>
      <div className="text-gray-500">{label}</div>
      <div className="whitespace-normal break-words">{value || "-"}</div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center text-center">
      <div className="mb-3 h-10 w-10 rounded-full bg-gray-200" />
      <h3 className="text-base font-semibold text-gray-900">Belum ada data</h3>
      <p className="mt-1 text-sm text-gray-500">
        Permintaan yang masuk akan tampil di sini. Gunakan filter untuk memudahkan peninjauan.
      </p>
    </div>
  );
}
function SkeletonRows() {
  return (
    <div className="space-y-2">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-4 w-full animate-pulse rounded bg-gray-200" />
      ))}
    </div>
  );
}

/* ---------- Modal alasan sederhana ---------- */
function ReasonDialog({ open, action, alasan, busy, onChangeAlasan, onClose, onConfirm }) {
  if (!open) return null;
  const title = action === "approved" ? "Setujui Permintaan" : "Tolak Permintaan";
  const cta = action === "approved" ? "Setujui" : "Tolak";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white shadow-lg p-5">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-gray-600">Tambahkan pesan singkat (opsional) untuk pemohon.</p>

        <textarea
          value={alasan}
          onChange={(e) => onChangeAlasan(e.target.value)}
          className="mt-3 w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          rows={3}
          placeholder="Contoh: Jadwal tersedia. Silakan cek email untuk detail."
        />

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            disabled={busy}
            className="rounded-xl border px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Menyimpan..." : cta}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Helper format waktu ---------- */
function formatWaktu(isoDateTime, tanggal, jam) {
  // Prioritas: ISO dari input datetime-local
  if (isoDateTime) {
    const dt = new Date(isoDateTime);
    if (!isNaN(dt)) return formatTanggalJam(dt);
  }
  // Fallback: tanggal + jam
  if (tanggal) {
    const dt = new Date(`${tanggal}T${(jam || "00:00").replace(".", ":")}`);
    if (!isNaN(dt)) return formatTanggalJam(dt);
    return jam ? `${tanggal}, ${jam}` : String(tanggal);
  }
  return "-";
}
function formatTanggalJam(dt) {
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, "0");
  const min = String(dt.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}.${min}`;
}
