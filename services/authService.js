import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/auth"; // ✅ auth.js se import karo

export const createUser = async (email, password, name, role) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    return { success: true, user: result.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};