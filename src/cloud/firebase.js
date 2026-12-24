// Conta opcional (e-mail e senha) e cópia dos dados no Firestore. Só é carregado quando a pessoa usa a conta.
// A apiKey é pública por desenho; quem protege os dados são as regras em firestore.rules.
import { initializeApp } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, signOut, deleteUser, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";
import { getFirestore, doc, runTransaction, deleteDoc, serverTimestamp } from "firebase/firestore";
import { readAll, writeAll } from "../api/client.js";
import { merge, strip } from "./merge.js";

const app = initializeApp({
  apiKey: "AIzaSyDdv11xHJWv57hhaXImlhZIV1bfbNJ4Djw",
  authDomain: "vence-73b74.firebaseapp.com",
  projectId: "vence-73b74",
  storageBucket: "vence-73b74.firebasestorage.app",
  messagingSenderId: "1096578619722",
  appId: "1:1096578619722:web:0169c8afc46ecfb1d089b3",
});
const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence });
const db = getFirestore(app);

export const idToken = (fresh) => auth.currentUser?.getIdToken(fresh);
export const verifyEmail = () => sendEmailVerification(auth.currentUser);
export const onUser = (fn) => onAuthStateChanged(auth, fn);
export const register = (email, pass) => createUserWithEmailAndPassword(auth, email, pass);
export const login = (email, pass) => signInWithEmailAndPassword(auth, email, pass);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
export const logout = () => signOut(auth);

export async function sync(lastText) {
  const ref = doc(db, "users", auth.currentUser.uid);
  const before = strip(readAll());
  const merged = await runTransaction(db, async (tx) => {
    const cloud = (await tx.get(ref)).data()?.data;
    const out = merge(readAll(), cloud, lastText);
    if (strip(out) !== cloud) tx.set(ref, { data: strip(out), updatedAt: serverTimestamp() });
    return out;
  });
  // A pessoa mexeu enquanto sincronizava: não sobrescreve, a próxima rodada junta.
  if (strip(readAll()) !== before) return { text: lastText, changed: false, again: true };
  writeAll(merged);
  return { text: strip(merged), changed: strip(merged) !== before };
}

// Exigência das lojas e da LGPD: apagar conta e cópia na nuvem.
export const checkPassword = (password) => reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, password));
export async function deleteAccount(password) {
  const user = auth.currentUser;
  await checkPassword(password);
  await deleteDoc(doc(db, "users", user.uid));
  await deleteUser(user);
}
