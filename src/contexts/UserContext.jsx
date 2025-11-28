/* @refresh reset */
// src/contexts/UserContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

const UserContext = createContext(null);

/** Provider global auth + data permintaan */
export function UserProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Feed permintaan (admin = semua, user = miliknya)
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // ---- Bootstrap auth + profil user ----
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      try {
        if (!u) {
          setAuthUser(null);
          setProfile(null);
          setRequests([]);
          setLoading(false);
          return;
        }
        setAuthUser(u);

        const uref = doc(db, "users", u.uid);
        const snap = await getDoc(uref);

        if (snap.exists()) {
          setProfile(snap.data());
        } else {
          const data = {
            email: u.email || "",
            name: u.displayName || "",
            role: "user",
            instansi: "",
            createdAt: serverTimestamp(),
          };
          await setDoc(uref, data, { merge: true });
          setProfile(data);
        }
      } catch (e) {
        console.error("Auth/profile init error:", e);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // ---- Live feed permintaan ----
  useEffect(() => {
    if (!authUser || !profile) return;

    let unsub;
    if (profile.role === "admin") {
      const qAll = query(collection(db, "requests"), orderBy("createdAt", "desc"));
      console.log("Listening to all requests (admin):", qAll);
      unsub = onSnapshot(
        qAll,
        (snap) => setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (err) => console.error("requests/admin snapshot error:", err)
      );
    } else {
      console.log("Listening to user requests:", authUser.uid);
      const qMine = query(
        collection(db, "requests"),
        where("userId", "==", authUser.uid),
        orderBy("createdAt", "desc")
      );
      console.log("Listening to user requests:", qMine);
      unsub = onSnapshot(
        qMine,
        (snap) => {
          setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })))},
        (err) => console.error("requests/user snapshot error:", err)
      );
    }
    return () => unsub && unsub();
  }, [authUser, profile]);

  // Realtime listener untuk koleksi requests
  useEffect(() => {
    const q = query(
      collection(db, "requests"), 
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const requestList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRequests(requestList);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching requests:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ---- Auth helpers ----
  async function login(emailOrObj, maybePass) {
    const email =
      typeof emailOrObj === "object" ? emailOrObj.email?.trim() : String(emailOrObj || "").trim();
    const password = typeof emailOrObj === "object" ? emailOrObj.password : maybePass;
    if (!email || !password) throw new Error("Email & password wajib diisi.");
    await signInWithEmailAndPassword(auth, email, password);
  }
  async function logout() {
    await signOut(auth);
  }

  // ---- Business logic ----

  /**
   * addRequest(payload)
   * - Tulis ke requests/{id} (pusat untuk admin)
   * - Tulis ke users/{uid}/requests/{id} (mirror untuk riwayat user)
   * - Merge ringkasan ke users/{uid}
   */
  async function addRequest(payload) {
    if (!authUser) throw new Error("Belum login");

    const reqRef = doc(collection(db, "requests"));

    const data = {
      id: reqRef.id,                 // simpan juga di dokumen
      userId: authUser.uid,
      email: payload.email || authUser.email || "",
      status: "pending",
      adminMessage: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ...payload, // penanggungJawab, wa, instansi/instansiNama, waktu, lokasi, alasan, dst.
    };

    const batch = writeBatch(db);

    // 1) Pusat
    batch.set(reqRef, data);

    // 2) Mirror per user
    const mirrorRef = doc(db, `users/${authUser.uid}/requests`, reqRef.id);
    batch.set(mirrorRef, data);

    // 3) Perbarui profil ringkas
    const uref = doc(db, "users", authUser.uid);
    batch.set(
      uref,
      {
        name: data.penanggungJawab || profile?.name || "",
        wa: data.wa || profile?.wa || "",
        instansi: data.instansiNama || data.instansi || profile?.instansi || "",
        alamatInstansi: data.alamatInstansi || profile?.alamatInstansi || "",
        lastRequestAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    try {
      await batch.commit();
      return reqRef.id;
    } catch (e) {
      console.error("addRequest failed:", e);
      // biar error terlihat jelas di UI pemanggil
      throw e;
    }
  }

  /** Update bebas pada dokumen pusat (gunakan hati-hati, rules harus mengizinkan) */
  async function updateRequest(id, updates) {
    await updateDoc(doc(db, "requests", id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  /**
   * updateRequestStatus(id, actionOrStatus, adminMessage?)
   * Sinkronkan status ke pusat + mirror (lookup userId dahulu).
   */
  async function updateRequestStatus(id, actionOrStatus, adminMessage = "") {
    const status =
      actionOrStatus === "approved" || actionOrStatus === "rejected" || actionOrStatus === "pending"
        ? actionOrStatus
        : String(actionOrStatus || "").toLowerCase();

    const snap = await getDoc(doc(db, "requests", id));
    if (!snap.exists()) throw new Error("Request tidak ditemukan");
    const uid = snap.data().userId;

    const patch = { status, adminMessage, updatedAt: serverTimestamp() };

    const batch = writeBatch(db);
    batch.set(doc(db, "requests", id), patch, { merge: true });
    if (uid) batch.set(doc(db, `users/${uid}/requests`, id), patch, { merge: true });
    await batch.commit();
  }

  const value = useMemo(() => {
    const user = authUser && profile ? { uid: authUser.uid, email: authUser.email, ...profile } : null;
    return {
      user,
      role: profile?.role || null,
      isLoading: loading,
      requests,
      login,
      logout,
      addRequest,
      updateRequest,
      updateRequestStatus,
    };
  }, [authUser, profile, loading, requests]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/** Hook named export (stabil untuk Fast Refresh) */
export function useUser() {
  return useContext(UserContext);
}

/** Default export tetap UserProvider agar import lama tidak rusak */
export default UserProvider;
