import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firestore";

// Get all follow ups (Admin)
export const getAllFollowUps = async () => {
  try {
    const snapshot = await getDocs(collection(db, "visits"));
    const visits = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toLocaleDateString("en-IN"),
    }));
    return visits.filter(v => v.status === "follow_up" && v.followUpDate);
  } catch (error) {
    console.error("Follow ups fetch error:", error);
    return [];
  }
};

// Get salesman follow ups
export const getMyFollowUps = async (salesmanId) => {
  try {
    const q = query(
      collection(db, "visits"),
      where("salesmanId", "==", salesmanId)
    );
    const snapshot = await getDocs(q);
    const visits = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toLocaleDateString("en-IN"),
    }));
    return visits.filter(v => v.status === "follow_up" && v.followUpDate);
  } catch (error) {
    console.error("My follow ups fetch error:", error);
    return [];
  }
};

// Categorize follow ups by date
export const categorizeFollowUps = (followUps) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const overdue = [];
  const todayList = [];
  const tomorrowList = [];
  const thisWeek = [];
  const upcoming = [];

  followUps.forEach(v => {
    const followDate = new Date(v.followUpDate);
    followDate.setHours(0, 0, 0, 0);

    if (followDate < today) overdue.push(v);
    else if (followDate.getTime() === today.getTime()) todayList.push(v);
    else if (followDate.getTime() === tomorrow.getTime()) tomorrowList.push(v);
    else if (followDate <= nextWeek) thisWeek.push(v);
    else upcoming.push(v);
  });

  return { overdue, today: todayList, tomorrow: tomorrowList, thisWeek, upcoming };
};