// functions/index.js

import { onCall, HttpsError } from "firebase-functions/v2/https";
import { setGlobalOptions } from "firebase-functions/v2";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

setGlobalOptions({ region: "us-central1", memory: "256MiB", timeoutSeconds: 60 });

// Init Admin SDK
initializeApp();

/**
 * Callable: createUserAccount
 * - Hanya admin
 * - Jika password diberikan (>=6), user bisa login langsung
 * - Jika kosong, kembalikan reset link
 */
export const createUserAccount = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Silakan login terlebih dahulu.");
  }

  const db = getFirestore();

  // Verifikasi admin
  const callerUid = request.auth.uid;
  const callerSnap = await db.collection("users").doc(callerUid).get();
  const caller = callerSnap.exists ? callerSnap.data() : null;
  if (!caller || caller.role !== "admin") {
    throw new HttpsError("permission-denied", "Hanya admin yang boleh membuat akun.");
  }

  const {
    email,
    displayName,
    instansiId = "",
    instansiNama = "",
    password = "",
    role = "user",
  } = request.data || {};

  if (!email || !displayName) {
    throw new HttpsError("invalid-argument", "Field 'email' dan 'displayName' wajib diisi.");
  }
  if (password && password.length > 0 && password.length < 6) {
    throw new HttpsError("invalid-argument", "Password minimal 6 karakter atau kosongkan.");
  }

  const auth = getAuth();

  // Cari/buat user
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
    const updatePayload = { displayName };
    if (password) updatePayload.password = password;
    await auth.updateUser(userRecord.uid, updatePayload);
  } catch (e) {
    if (e.code === "auth/user-not-found") {
      const createPayload = { email, displayName, disabled: false };
      if (password) createPayload.password = password;
      userRecord = await auth.createUser(createPayload);
    } else {
      throw new HttpsError("internal", e.message || "Gagal membuat akun (Auth).");
    }
  }

  // Claims role
  await auth.setCustomUserClaims(userRecord.uid, { role });

  // Simpan profil
  await db.collection("users").doc(userRecord.uid).set(
    {
      email,
      name: displayName,
      role,
      instansi: instansiNama || "",
      instansiId,
      updatedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  // Hasil
  if (password) {
    return { uid: userRecord.uid, passwordSet: true };
  } else {
    const link = await auth.generatePasswordResetLink(email);
    return { uid: userRecord.uid, passwordResetLink: link };
  }
});
