// src/pages/FinishEmailLink.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

const normalizeEmail = (e) => (e || "").trim().toLowerCase();

export default function FinishEmailLink() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(() => localStorage.getItem("emailForSignIn") || "");
  const [busy, setBusy] = useState(true);
  const [msg, setMsg] = useState(null); // {type, text}
  const [linkValid, setLinkValid] = useState(false);

  useEffect(() => {
    const href = window.location.href;
    const valid = isSignInWithEmailLink(auth, href);
    setLinkValid(valid);

    if (valid && email) {
      handleFinish(email, href);
    } else {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFinish = async (emailInput, href) => {
    const emailLower = normalizeEmail(emailInput);
    if (!emailLower) {
      setMsg({
        type: "error",
        text:
          "Email wajib diisi. Jika membuka link dari perangkat berbeda, masukkan email yang menerima undangan.",
      });
      setBusy(false);
      return;
    }

    setBusy(true);
    setMsg(null);

    try {
      // 1) Login tanpa password
      const cred = await signInWithEmailLink(auth, emailLower, href);
      const uid = cred.user?.uid;

      // 2) Ambil undangan berdasarkan email lowercase
      const invRef = doc(db, "invites", emailLower);
      const invSnap = await getDoc(invRef);
      const invite = invSnap.exists() ? invSnap.data() : null;

      // 3) Tulis profil users/{uid}
      const userRef = doc(db, "users", uid);
      const payload = {
        email: emailLower,
        name: invite?.name || "",
        role: "user",
        instansiId: invite?.instansiId || null,
        instansi: invite?.instansiNama || null,
        updatedAt: serverTimestamp(),
      };
      // createdAt jika dokumen baru
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) payload.createdAt = serverTimestamp();
      await setDoc(userRef, payload, { merge: true });

      // 4) Tandai undangan used
      if (invSnap.exists() && invite?.used !== true) {
        await updateDoc(invRef, {
          used: true,
          usedAt: serverTimestamp(),
          usedByUid: uid,
        });
      }

      // 5) Selesai
      localStorage.removeItem("emailForSignIn");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error(err);
      let text = "Gagal menyelesaikan login. Silakan coba lagi.";
      if (err?.code === "auth/invalid-action-code" || err?.code === "auth/expired-action-code") {
        text = "Link tidak valid atau kadaluarsa. Minta admin kirim ulang undangan.";
      } else if (err?.code === "auth/invalid-email") {
        text = "Format email tidak valid. Pastikan email sesuai undangan.";
      } else if (err?.code === "auth/too-many-requests") {
        text = "Kuota proses login (Spark) habis hari ini. Coba lagi besok.";
      }
      setMsg({ type: "error", text });
      setBusy(false);
    }
  };

  const onSubmitManual = async (e) => {
    e.preventDefault();
    if (!linkValid) {
      setMsg({ type: "error", text: "Link ini tidak valid. Buka link dari email undangan." });
      return;
    }
    await handleFinish(email, window.location.href);
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <main className="max-w-lg mx-auto p-6">
        <h1 className="text-2xl font-bold mb-2">Selesaikan Masuk</h1>
        <p className="text-sm text-gray-600 mb-6">
          Verifikasi login tanpa password menggunakan tautan email.
        </p>

        {busy ? (
          <div className="rounded border border-gray-200 bg-gray-50 p-3 text-sm">
            Memproses... Mohon tunggu sebentar.
          </div>
        ) : (
          <>
            <form onSubmit={onSubmitManual} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">
                  Email (sama dengan yang menerima undangan)
                </label>
                <input
                  type="email"
                  className="w-full border rounded px-3 py-2 focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@instansi.go.id"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full rounded px-4 py-2 font-medium bg-black text-white hover:bg-gray-900 transition"
              >
                Lanjutkan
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
          </>
        )}
      </main>
    </div>
  );
}
