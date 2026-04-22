"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth, getUserRole } from "@/lib/auth";
import { useEffect, useState } from "react";

const ADMIN_MENU = [
  { label: "Dashboard", href: "/dashboard", icon: "📊" },
  { label: "All Visits", href: "/visits", icon: "📋" },
  { label: "Salesmen", href: "/salesmen", icon: "👥" },
  { label: "Reports", href: "/reports", icon: "📈" },
  { label: "Follow Ups", href: "/follow-ups", icon: "📅" },
  { label: "Stock", href: "/stock", icon: "📈" },
];

const SALES_MENU = [
  { label: "Map", href: "/map", icon: "🗺️" },
  { label: "My Visits", href: "/my-visits", icon: "📋" },
  { label: "Reports", href: "/my-reports", icon: "📈" },
  { label: "Follow Ups", href: "/my-followups", icon: "📅" },
];

export default function Sidebar({ onClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const r = await getUserRole(user.uid);
        setRole(r);
        setUserName(user.email);
      } else {
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, []);

  const menuItems = role === "admin" ? ADMIN_MENU : SALES_MENU;

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <div className="h-full w-full bg-blue-700 text-white flex flex-col">

      {/* Logo + Close Button */}
      <div className="p-6 border-b border-blue-600 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">CRM Pro</h1>
          <p className="text-blue-200 text-sm mt-1">
            {role === "admin" ? "Admin Panel" : "Sales Panel"}
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white text-2xl font-bold lg:hidden">
            ✕
          </button>
        )}
      </div>

      {/* User Info */}
      <div className="px-6 py-3 bg-blue-800 text-xs text-blue-200 truncate">
        {userName}
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={handleNavClick}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium
              ${pathname === item.href
                ? "bg-white text-blue-700"
                : "hover:bg-blue-600 text-white"}`}>
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-blue-600">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-blue-600 transition font-medium">
          <span className="text-xl">🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}