import { getAuth } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc } from "firebase/firestore";
import app from "./firebase";
import { db } from "./firestore";

// ✅ auth export — yahi missing tha
export const auth = getAuth(app);

// User ka role fetch karo Firestore se
export const getUserRole = async (uid) => {
  try {
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data().role;
    }
    return "sales"; // default
  } catch {
    return "sales";
  }
};

// Naya user create karo (Auth + Firestore)
export const createUser = async (email, password, name, role) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const uid = result.user.uid;

    await setDoc(doc(db, "users", uid), {
      name,
      email,
      role,
    });

    return { success: true, uid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};