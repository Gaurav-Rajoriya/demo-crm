"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getVisitsBySalesman } from "@/services/visitService";
import { auth } from "@/lib/auth";

const STATUS_STYLES = {
  visited: "bg-green-100 text-green-700",
  interested: "bg-orange-100 text-orange-700",
  not_interested: "bg-red-100 text-red-700",
  follow_up: "bg-blue-100 text-blue-700",
};

const STATUS_LABELS = {
  visited: "✅ Visited",
  interested: "🔥 Interested",
  not_interested: "❌ Not Interested",
  follow_up: "📅 Follow Up",
};

export default function MyVisitsPage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const data = await getVisitsBySalesman(user.uid);
        setVisits(data);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <Layout>
      <div className="p-8">
        <h1 className="text-3xl font-bold text-blue-600 mb-1">📋 My Visits</h1>
        <p className="text-gray-500 mb-6">Sirf tumhari visits: {visits.length} total</p>

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && visits.length === 0 && (
          <div className="text-center mt-20 text-gray-400">
            <p className="text-5xl mb-4">📭</p>
            <p className="text-lg">Abhi koi visit nahi — Map pe jao aur visit add karo!</p>
          </div>
        )}

        <div className="grid gap-4">
          {visits.map((visit) => (
            <div key={visit.id} className="bg-white rounded-2xl shadow p-5 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-800">{visit.leadName}</h3>
                <p className="text-gray-500 text-sm">📍 {visit.leadAddress}</p>
                <p className="text-gray-500 text-sm mt-1">🛍️ {visit.product}</p>
                {visit.followUpDate && (
                  <p className="text-blue-500 text-sm">📅 Follow up: {visit.followUpDate}</p>
                )}
                <p className="text-gray-400 text-xs mt-1">{visit.createdAt}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${STATUS_STYLES[visit.status]}`}>
                {STATUS_LABELS[visit.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}