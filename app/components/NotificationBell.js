"use client";

import { useState, useEffect, useRef } from "react";
import { auth } from "@/lib/auth";
import { getVisitsBySalesman, getAllVisits } from "@/services/visitService";
import { getUserRole } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState(null);
  const ref = useRef(null);
  const router = useRouter();

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (!user) return;
      const userRole = await getUserRole(user.uid);
      setRole(userRole);

      const visits = userRole === "admin"
        ? await getAllVisits()
        : await getVisitsBySalesman(user.uid);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const upcoming = visits.filter(v => {
        if (!v.followUpDate || v.status !== "follow_up") return false;
        const followDate = new Date(v.followUpDate);
        followDate.setHours(0, 0, 0, 0);
        return followDate >= today;
      }).sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));

      const notifs = upcoming.map(v => {
        const followDate = new Date(v.followUpDate);
        followDate.setHours(0, 0, 0, 0);
        const isToday = followDate.getTime() === today.getTime();
        const isTomorrow = followDate.getTime() === tomorrow.getTime();

        return {
          id: v.id,
          title: isToday
            ? "Follow-up Today!"
            : isTomorrow
            ? "Follow-up Tomorrow"
            : `Follow-up on ${v.followUpDate}`,
          body: `${v.prospectName} — ${v.companyName || ""}`,
          date: v.followUpDate,
          isToday,
          isTomorrow,
          contactNo: v.contactNo,
          address: v.prospectAddress,
        };
      });

      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => n.isToday || n.isTomorrow).length);

      // Browser Push Notification for today's follow-ups
      if (Notification.permission === "granted") {
        notifs.filter(n => n.isToday).forEach(n => {
          new Notification("CRM Pro — Follow-up Reminder", {
            body: `${n.body} is scheduled for today!`,
            icon: "/favicon.ico",
          });
        });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
          if (permission === "granted") {
            notifs.filter(n => n.isToday).forEach(n => {
              new Notification("CRM Pro — Follow-up Reminder", {
                body: `${n.body} is scheduled for today!`,
                icon: "/favicon.ico",
              });
            });
          }
        });
      }
    });

    return () => unsub();
  }, []);

  const handleCall = (contactNo) => {
    if (contactNo) window.location.href = `tel:${contactNo}`;
  };

  const handleLocation = (address) => {
    if (address) {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
        "_blank"
      );
    }
  };

  return (
    <div className="relative" ref={ref}>

      {/* Bell Button */}
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-gray-100 transition">
        <span className="text-2xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border z-50 overflow-hidden">

          {/* Header */}
          <div className="px-4 py-3 bg-blue-600 text-white flex justify-between items-center">
            <div>
              <p className="font-bold">Follow-up Reminders</p>
              <p className="text-blue-100 text-xs">{notifications.length} upcoming</p>
            </div>
            <button onClick={() => setOpen(false)}
              className="text-blue-200 hover:text-white text-xl font-bold">✕</button>
          </div>

          {/* Notification List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <p className="text-3xl mb-2">🎉</p>
                <p className="text-sm">No pending follow-ups!</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif.id}
                  className={`p-4 border-b hover:bg-gray-50 transition
                    ${notif.isToday ? "bg-red-50 border-l-4 border-l-red-500" :
                    notif.isTomorrow ? "bg-orange-50 border-l-4 border-l-orange-400" :
                    "border-l-4 border-l-blue-200"}`}>

                  <div className="flex justify-between items-start mb-1">
                    <p className={`text-sm font-bold
                      ${notif.isToday ? "text-red-600" :
                      notif.isTomorrow ? "text-orange-600" :
                      "text-blue-600"}`}>
                      {notif.isToday ? "🚨" : notif.isTomorrow ? "⚠️" : "📅"} {notif.title}
                    </p>
                  </div>

                  <p className="text-gray-700 text-sm">{notif.body}</p>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-2">
                    {notif.contactNo && (
                      <button
                        onClick={() => handleCall(notif.contactNo)}
                        className="bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-1 rounded-lg font-medium hover:bg-green-100 transition">
                        📞 Call
                      </button>
                    )}
                    {notif.address && (
                      <button
                        onClick={() => handleLocation(notif.address)}
                        className="bg-blue-50 text-blue-700 border border-blue-200 text-xs px-3 py-1 rounded-lg font-medium hover:bg-blue-100 transition">
                        📍 Location
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 bg-gray-50 border-t">
            <button
              onClick={() => {
                router.push(role === "admin" ? "/follow-ups" : "/my-followups");
                setOpen(false);
              }}
              className="w-full text-center text-blue-600 text-sm font-medium hover:underline">
              View All Follow-ups →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}