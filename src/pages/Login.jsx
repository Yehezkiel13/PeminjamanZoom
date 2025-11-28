// src/pages/Login.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useUser } from "../contexts/UserContext";

export default function Login() {
  const { login } = useUser(); // asumsi ini menyimpan user ke context
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const MAX_RETRIES = 3;
  const navigate = useNavigate();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!isOnline) {
      setError("Tidak ada koneksi internet. Silakan periksa koneksi Anda.");
      return;
    }

    setError("");
    setBusy(true);

    const attemptLogin = async (attempt = 0) => {
      try {
        // Exponential backoff delay
        if (attempt > 0) {
          const backoffDelay = Math.min(1000 * Math.pow(2, attempt - 1), 8000);
          setError(`Mencoba menghubungkan kembali dalam ${backoffDelay/1000} detik...`);
          await wait(backoffDelay);
        }

        // Cek koneksi sebelum mencoba
        if (!navigator.onLine) {
          throw new Error("offline");
        }

        // 1) Login ke Firebase Authentication
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const uid = cred.user.uid;

        // 2) Ambil profil dari Firestore
        const userRef = doc(db, "users", uid);
        const snap = await getDoc(userRef);

        const profile = snap.exists()
          ? snap.data()
          : { role: "user", email: cred.user.email || email.trim() };

        // 3) Simpan ke context
        login({
          uid,
          email: profile.email || cred.user.email || email.trim(),
          role: profile.role || "user",
          name: profile.name || "",
          instansi: profile.instansi || "",
        });

        // 4) Arahkan sesuai role
        if ((profile.role || "user") === "admin") {
          navigate("/admin/panel", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } catch (err) {
        console.error("Login attempt error:", err);

        if (err.message === "offline") {
          setError("Tidak ada koneksi internet. Silakan periksa koneksi Anda.");
          return;
        }

        // Handle network errors with exponential backoff retry
        if (err?.code === "auth/network-request-failed" && attempt < MAX_RETRIES) {
          setError(`Gagal terhubung ke server. Percobaan ${attempt + 1}/${MAX_RETRIES}`);
          setRetryCount(attempt + 1);
          return attemptLogin(attempt + 1);
        }

        let msg = "Email atau password salah";
        if (err?.code === "auth/user-not-found") msg = "Akun belum terdaftar di Authentication.";
        else if (err?.code === "auth/wrong-password") msg = "Password salah.";
        else if (err?.code === "auth/too-many-requests") msg = "Terlalu banyak percobaan. Coba beberapa menit lagi.";
        else if (err?.code === "auth/invalid-email") msg = "Format email tidak valid.";
        else if (err?.code === "auth/network-request-failed") msg = "Gagal terhubung ke server. Periksa koneksi internet Anda.";
        setError(msg);
        throw err;
      }
    };

    try {
      await attemptLogin();
    } catch (err) {
      console.error("Final error:", err);
    } finally {
      setBusy(false);
      setRetryCount(0);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-center mb-4">Masuk</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input
              type="email"
              className="w-full border rounded px-3 py-2 focus:outline-none"
              placeholder="email@admin.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="w-full border rounded px-3 py-2 pr-20 focus:outline-none"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-sm underline"
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className={`w-full rounded px-4 py-2 font-medium text-white ${
              busy ? "bg-gray-700" : "bg-black hover:bg-gray-900"
            } transition`}
          >
            {busy ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>

      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 bg-red-500 text-white p-2 text-center">
          Tidak ada koneksi internet
        </div>
      )}
    </div>
  );
}
