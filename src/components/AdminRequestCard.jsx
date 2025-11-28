// src/components/AdminRequestCard.jsx
import { useState } from "react";

export default function AdminRequestCard({ data, onUpdate }) {
  if (!data) return null;

  const { id, nama, tanggal, status, catatan } = data || {};
  const [showInput, setShowInput] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [note, setNote] = useState("");

  const handleResponse = (reject) => {
    setIsRejecting(reject);
    setShowInput(true);
  };

  const handleSubmit = () => {
    const newStatus = isRejecting ? "rejected" : "accepted";
    if (!note.trim()) return alert("Mohon isi catatan sebelum mengirim.");

    const confirmText = `Yakin ingin ${newStatus === "accepted" ? "menerima" : "menolak"} permintaan ini?`;
    if (!window.confirm(confirmText)) return;

    onUpdate(id, newStatus, note.trim());
    setNote("");
    setShowInput(false);
  };

  return (
    <div className="bg-white p-4 rounded shadow space-y-2">
      <div>
        <h2 className="text-lg font-semibold">{nama}</h2>
        <p className="text-sm text-gray-600">Tanggal: {tanggal}</p>
        <p
          className={`text-sm font-medium ${
            status === "accepted"
              ? "text-green-600"
              : status === "rejected"
              ? "text-red-600"
              : "text-yellow-600"
          }`}
        >
          Status: {status}
        </p>
        {catatan && <p className="text-sm italic">Catatan: {catatan}</p>}
      </div>

      {status === "pending" && !showInput && (
        <div className="flex gap-2">
          <button
            onClick={() => handleResponse(false)}
            className="px-3 py-1 bg-green-500 text-white rounded"
          >
            Terima
          </button>
          <button
            onClick={() => handleResponse(true)}
            className="px-3 py-1 bg-red-500 text-white rounded"
          >
            Tolak
          </button>
        </div>
      )}

      {showInput && (
        <div>
          <textarea
            className="w-full p-2 border rounded"
            placeholder={isRejecting ? "Alasan penolakan..." : "Catatan pengiriman..."}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
          <button
            onClick={handleSubmit}
            className="mt-2 px-4 py-1 bg-blue-600 text-white rounded"
          >
            Kirim
          </button>
        </div>
      )}
    </div>
  );
}
