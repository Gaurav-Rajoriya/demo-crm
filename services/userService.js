import { collection, addDoc, getDocs } from "firebase/firestore";
import { db } from "@/lib/firestore";

// CREATE USER
export const addUser = async (data) => {
  try {
    const res = await addDoc(collection(db, "users"), data);
    return res.id;
  } catch (error) {
    console.error(error);
  }
};

// GET USERS
export const getUsers = async () => {
  const snapshot = await getDocs(collection(db, "users"));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};