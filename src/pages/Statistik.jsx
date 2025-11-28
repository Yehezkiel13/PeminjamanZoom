import { useUser } from "../contexts/UserContext";

export default function Statistik() {
  const { requests, users } = useUser();

  const totalPengguna = users.length;
  const totalPeminjaman = requests.length;

  // Urutkan berdasarkan waktu pinjam terakhir yang telah disetujui
  const terakhirDipinjam = requests
    .filter((r) => r.status === "selesai")
    .sort(
      (a, b) =>
        new Date(b.tanggal + " " + b.jamMulai) -
        new Date(a.tanggal + " " + a.jamMulai)
    )[0];

  // Hitung jumlah per status
  const jumlahDiproses = requests.filter((r) => r.status === "proses").length;
  const jumlahSelesai = requests.filter((r) => r.status === "selesai").length;
  const jumlahDitolak = requests.filter((r) => r.status === "ditolak").length;

  return (
    <section className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold text-blue-600 mb-4">Statistik Penggunaan</h2>
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg p-4 bg-blue-100 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-600">Total Pengguna</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{totalPengguna}</p>
        </div>
        <div className="rounded-lg p-4 bg-green-100 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-600">Total Peminjaman</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{totalPeminjaman}</p>
        </div>
        <div className="rounded-lg p-4 bg-yellow-100 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-600">Terakhir Dipinjam</p>
          <p className="text-sm font-bold text-gray-800 mt-1">
            {terakhirDipinjam
              ? `${terakhirDipinjam.tanggal}, ${terakhirDipinjam.jamMulai}`
              : "-"}
          </p>
        </div>
        <div className="rounded-lg p-4 bg-blue-200 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-600">Sedang Diproses</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{jumlahDiproses}</p>
        </div>
        <div className="rounded-lg p-4 bg-green-200 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-600">Selesai</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{jumlahSelesai}</p>
        </div>
        <div className="rounded-lg p-4 bg-red-200 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-600">Ditolak</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{jumlahDitolak}</p>
        </div>
      </div>
    </section>
  );
}
