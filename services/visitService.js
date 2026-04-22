import { 
  collection, addDoc, getDocs, getDoc,
  query, where, orderBy, Timestamp,
  doc, updateDoc 
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db } from "@/lib/firestore";
import { storage } from "@/lib/storage";




// Image Base64 convert
export const convertToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};



// IMAGE UPLOAD
export const uploadVisitImage = async (file, visitId) => {
  try {
    const storageRef = ref(storage, `visits/${visitId}_${Date.now()}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return { success: true, url };
  } catch (error) {
    console.error("Image upload error:", error);
    return { success: false, url: null };
  }
};

// VISIT SAVE
export const saveVisit = async (visitData) => {
  try {
    const res = await addDoc(collection(db, "visits"), {
      ...visitData,
      createdAt: Timestamp.now(),
    });
    return { success: true, id: res.id };
  } catch (error) {
    console.error("Visit save error:", error);
    return { success: false, error };
  }
};

// VISIT EDIT
export const updateVisit = async (visitId, updatedData) => {
  try {
    const ref = doc(db, "visits", visitId);
    await updateDoc(ref, {
      ...updatedData,
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    console.error("Visit update error:", error);
    return { success: false, error };
  }
};

// SAARI VISITS (Admin)
export const getAllVisits = async () => {
  try {
    const q = query(
      collection(db, "visits"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toLocaleDateString("en-IN"),
    }));
  } catch (error) {
    console.error("Visits fetch error:", error);
    return [];
  }
};

// SALESMAN KI VISITS
export const getVisitsBySalesman = async (salesmanId) => {
  try {
    const q = query(
      collection(db, "visits"),
      where("salesmanId", "==", salesmanId)
    );
    const snapshot = await getDocs(q);
    const visits = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toLocaleDateString("en-IN"),
    }));

    // JS se sort karenge — index nahi chahiye
    return visits.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  } catch (error) {
    console.error("Salesman visits fetch error:", error);
    return [];
  }
};

// VISIT DELETE
export const deleteVisit = async (visitId) => {
  try {
    const { deleteDoc, doc } = await import("firebase/firestore");
    await deleteDoc(doc(db, "visits", visitId));
    return { success: true };
  } catch (error) {
    console.error("Visit delete error:", error);
    return { success: false };
  }
};


// EK CLIENT KI SAARI VISITS (history)
export const getVisitsByLead = async (leadName) => {
  try {
    const q = query(
      collection(db, "visits"),
      where("prospectName", "==", leadName),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toLocaleDateString("en-IN"),
    }));
  } catch (error) {
    return [];
  }
};