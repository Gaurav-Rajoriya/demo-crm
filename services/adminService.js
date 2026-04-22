import { collection, getDocs, query, orderBy, doc, setDoc, updateDoc, deleteDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

// Get all visits with full details
export const getAllVisitsAdmin = async () => {
  try {
    const snapshot = await getDocs(collection(db, "visits"));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toLocaleDateString("en-IN"),
    }));
  } catch (error) {
    console.error("Admin visits error:", error);
    return [];
  }
};

// Get all salesmen
export const getAllSalesmen = async () => {
  try {
    const snapshot = await getDocs(collection(db, "users"));
    return snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(u => u.role === "sales");
  } catch (error) {
    console.error("Salesmen fetch error:", error);
    return [];
  }
};

// Get salesman last location
export const getSalesmanLocation = async (uid) => {
  try {
    const ref = doc(db, "locations", uid);
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data();
    return null;
  } catch (error) {
    return null;
  }
};

// Get all locations
export const getAllLocations = async () => {
  try {
    const snapshot = await getDocs(collection(db, "locations"));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    return [];
  }
};

// Save stock
export const saveStock = async (stockData) => {
  try {
    await setDoc(doc(db, "stock", "products"), {
      ...stockData,
      updatedAt: new Date().toISOString(),
    });
    return { success: true };
  } catch (error) {
    console.error("Stock save error:", error);
    return { success: false };
  }
};

// Get stock
export const getStock = async () => {
  try {
    const ref = doc(db, "stock", "products");
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data();
    return null;
  } catch (error) {
    return null;
  }
};

// Add salesman
export const addSalesman = async (uid, data) => {
  try {
    await setDoc(doc(db, "users", uid), data);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
};

// Delete salesman
export const deleteSalesman = async (uid) => {
  try {
    await deleteDoc(doc(db, "users", uid));
    return { success: true };
  } catch (error) {
    return { success: false };
  }
};