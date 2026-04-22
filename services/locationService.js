import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

// Save salesman location
export const updateMyLocation = async (uid, email) => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const locationData = {
          uid,
          email,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          updatedAt: new Date().toISOString(),
          isOnline: true,
        };
        try {
          await setDoc(doc(db, "locations", uid), locationData);
          resolve(locationData);
        } catch (error) {
          resolve(null);
        }
      },
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
};

// Mark offline
export const markOffline = async (uid) => {
  try {
    await setDoc(doc(db, "locations", uid), {
      isOnline: false,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (error) {
    console.error("Mark offline error:", error);
  }
};