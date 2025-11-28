// src/pages/SignIn.jsx
import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserContext";
import { auth, db } from "../lib/firebase";
import { sendSignInLinkToEmail } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

const actionCodeSettings = {
  url: `${window.location.origin}/finish-signin`,
  handleCodeInApp: true,
  // dynamicLinkDomain: "xxxx.page.link", // kalau tidak ada, jangan diset
};

const normalizeEmail = (e) => (e || "").trim().toLowerCase();

export default function SignIn() {
  const { role } = useUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [instansiId, setInstansiId] = useState("");
  const [instansiOptions, setInstansiOptions] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // {type:'success'|'error'|'info', text:string}

  const isAdmin = role === "admin";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const qref = query(collection(db, "instansi"), orderBy("nama"));
        const snap = await getDocs(qref);
        const items = snap.docs.map((d) => {
          const data = d.data() || {};
          return { id: d.id, name: data.nama || data.name || d.id };
        });
        if (mounted) setInstansiOptions(items);
      } catch (e) {
        console.error("[INSTANSI LOAD ERROR]", e);
        if (mounted) {
          setMsg({
            type: "info",
            text:
              "Tidak bisa memuat daftar instansi. Pastikan koleksi 'instansi' ada (ini tidak menghalangi kirim undangan).",
          });
        }
      }
    })();
    return () => (mounted = false);
  }, []);

  const handleInviteByLink = async (e) => {
    e.preventDefault();
    setMsg(null);

    if (!isAdmin) {
      setMsg({
        type: "error",
        text: "Akses ditolak. Hanya admin yang dapat membuat undangan.",
      });
      return;
    }

    const nameTrim = name.trim();
    const emailLower = normalizeEmail(email);
    if (!nameTrim || !emailLower || !instansiId) {
      setMsg({ type: "error", text: "Lengkapi nama, instansi, dan email." });
      return;
    }

    const selectedInstansi = instansiOptions.find((x) => x.id === instansiId);

    setBusy(true);
    try {
      // 1) Tulis/merge undangan ke Firestore
      try {
        const inviteRef = doc(db, "invites", emailLower);
        await setDoc(
          inviteRef,
          {
            email: emailLower,
            name: nameTrim,
            instansiId,
            instansiNama: selectedInstansi?.name || null,
            role: "user",
            createdBy: {
              uid: auth.currentUser?.uid || null,
              email: auth.currentUser?.email || null,
            },
            createdAt: serverTimestamp(),
            used: false,
          },
          { merge: true }
        );
      } catch (fireErr) {
        console.error("[INVITE WRITE ERROR]", fireErr?.code, fireErr);
        // Rules biasanya di sini
        let text = "Gagal menulis undangan ke Firestore.";
        if (fireErr?.code === "permission-denied") {
          text =
            "Akses ditolak oleh Firestore Rules. Pastikan akun Anda punya role 'admin' pada users/{uid}.";
        }
        throw new Error(`__FIRESTORE__:${text}`);
      }

      // 2) Kirim email-link
      try {
        await sendSignInLinkToEmail(auth, emailLower, actionCodeSettings);
      } catch (authErr) {
        console.error("[SEND LINK ERROR]", authErr?.code, authErr?.message, authErr);
        // Mapping error ramah + tampilkan kode supaya jelas
        let text = "Terjadi masalah saat mengirim link undangan.";
        switch (authErr?.code) {
          case "auth/operation-not-allowed":
            text =
              "Email Link belum diaktifkan. Aktifkan di Authentication → Sign-in method → Email/Password → centang 'Email link (passwordless)'.";
            break;
          case "auth/invalid-continue-uri":
            text =
              "URL pengalihan tidak valid. Pastikan actionCodeSettings.url mengarah ke /finish-signin.";
            break;
          case "auth/unauthorized-continue-uri":
          case "auth/domain-not-allowed":
            text =
              "Domain belum diizinkan. Tambahkan 'localhost' dan domain produksi di Authentication → Settings → Authorized domains.";
            break;
          case "auth/invalid-email":
            text = "Format email tidak valid.";
            break;
          case "auth/too-many-requests":
            text =
              "Kuota email-link (Spark) habis hari ini. Coba lagi besok.";
            break;
          default:
            text += ` (kode: ${authErr?.code || "unknown"})`;
        }
        // Gagal kirim email? rollback ringan atau biarkan undangan tetap ada.
        setMsg({ type: "error", text });
        return; // stop flow di sini
      }

      // 3) Simpan email di localStorage untuk auto-prefill
      localStorage.setItem("emailForSignIn", emailLower);

      setMsg({
        type: "success",
        text:
          "Link undangan terkirim. Penerima tinggal klik link di email untuk menyelesaikan pendaftaran.",
      });

      setName("");
      setEmail("");
      setInstansiId("");
    } catch (err) {
      // Tangkap error dari blok Firestore (ditandai __FIRESTORE__)
      const msgText =
        String(err?.message || "").startsWith("__FIRESTORE__:")
          ? String(err.message).replace("__FIRESTORE__:", "")
          : "Terjadi masalah yang tidak terduga. Coba lagi.";
      setMsg({ type: "error", text: msgText });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <section className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-2">Buat Akun User (Email Link)</h1>
        <p className="text-sm text-gray-600 mb-6">
          Sistem akan mengirim tautan login tanpa password ke email penerima.
        </p>

        <form onSubmit={handleInviteByLink} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Nama</label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2 focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Instansi</label>
            <select
              className="w-full border rounded px-3 py-2 bg-white focus:outline-none"
              value={instansiId}
              onChange={(e) => setInstansiId(e.target.value)}
            >
              <option value="">-- Pilih instansi --</option>
              {instansiOptions.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full border rounded px-3 py-2 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@instansi.go.id"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className={`w-full rounded px-4 py-2 font-medium ${
              busy ? "bg-gray-700" : "bg-black hover:bg-gray-900"
            } text-white transition`}
          >
            {busy ? "Mengirim..." : "Kirim Link Undangan"}
          </button>
        </form>

        {msg && (
          <div
            className={`mt-4 rounded p-3 text-sm ${
              msg.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : msg.type === "error"
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-gray-50 text-gray-700 border border-gray-200"
            }`}
          >
            {msg.text}
          </div>
        )}

        <p className="mt-3 text-center text-xs text-gray-500">
          Fitur ini berjalan 100% client-side di Spark plan.
        </p>
      </section>
    </div>
  );
}
