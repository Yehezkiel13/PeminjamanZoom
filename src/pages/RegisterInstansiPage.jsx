// src/pages/RegisterInstansiPage.jsx
import RegisterInstansi from "../components/RegisterInstansi";

export default function RegisterInstansiPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md p-8 bg-white border border-gray-200 shadow-xl rounded-2xl">
        <h1 className="text-2xl font-bold text-center text-black mb-6">
          Daftarkan Instansi
        </h1>
        <RegisterInstansi />
      </div>
    </div>
  );
}
