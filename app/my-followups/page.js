"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { auth } from "@/lib/auth";
import { getMyFollowUps, categorizeFollowUps } from "@/services/followUpService";
import FollowUpCard from "@/app/components/FollowUpCard";

const SECTIONS = [
  { key: "overdue", label: "🚨 Overdue", emptyMsg: "No overdue follow-ups!" },
  { key: "today", label: "🔥 Today", emptyMsg: "No follow-ups for today!" },
  { key: "tomorrow", label: "⚠️ Tomorrow", emptyMsg: "No follow-ups for tomorrow!" },
  { key: "thisWeek", label: "📅 This Week", emptyMsg: "No follow-ups this week!" },
  { key: "upcoming", label: "🕐 Upcoming", emptyMsg: "No upcoming follow-ups!" },
];

export default function MyFollowUpsPage() {
  const [categorized, setCategorized] = useState({
    overdue: [], today: [], tomorrow: [], thisWeek: [], upcoming: []
  });
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("today");
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (!user) return;
      const followUps = await getMyFollowUps(user.uid);
      const cats = categorizeFollowUps(followUps);
      setCategorized(cats);
      setTotalCount(followUps.length);

      // Auto select overdue if exists
      if (cats.overdue.length > 0) setActiveSection("overdue");
      else if (cats.today.length > 0) setActiveSection("today");

      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <Layout>
      <div className="p-4 sm:p-6">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-blue-600">📅 My Follow Ups</h1>
          <p className="text-gray-500 text-sm mt-1">
            {totalCount} total pending follow-ups
          </p>
        </div>

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Summary Pills */}
            <div className="flex gap-2 flex-wrap mb-6">
              {SECTIONS.map(section => (
                <button
                  key={section.key}
                  onClick={() => setActiveSection(section.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition
                    ${activeSection === section.key
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"}`}>
                  {section.label} ({categorized[section.key].length})
                </button>
              ))}
            </div>

            {/* Follow Up List */}
            {SECTIONS.map(section => (
              activeSection === section.key && (
                <div key={section.key}>
                  {categorized[section.key].length === 0 ? (
                    <div className="text-center mt-20 text-gray-400">
                      <p className="text-5xl mb-3">🎉</p>
                      <p className="text-base font-medium">{section.emptyMsg}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {categorized[section.key]
                        .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
                        .map(visit => (
                          <FollowUpCard
                            key={visit.id}
                            visit={visit}
                            type={section.key}
                            showSalesman={false}
                          />
                        ))}
                    </div>
                  )}
                </div>
              )
            ))}
          </>
        )}
      </div>
    </Layout>
  );
}