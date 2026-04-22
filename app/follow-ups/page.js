"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getAllFollowUps, categorizeFollowUps } from "@/services/followUpService";
import FollowUpCard from "@/app/components/FollowUpCard";

const SECTIONS = [
  { key: "overdue", label: "🚨 Overdue" },
  { key: "today", label: "🔥 Today" },
  { key: "tomorrow", label: "⚠️ Tomorrow" },
  { key: "thisWeek", label: "📅 This Week" },
  { key: "upcoming", label: "🕐 Upcoming" },
];

export default function AdminFollowUpsPage() {
  const [categorized, setCategorized] = useState({
    overdue: [], today: [], tomorrow: [], thisWeek: [], upcoming: []
  });
  const [allFollowUps, setAllFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("today");
  const [filterSalesman, setFilterSalesman] = useState("all");
  const [salesmenList, setSalesmenList] = useState([]);

  const loadData = async (salesmanFilter = "all") => {
    const followUps = await getAllFollowUps();
    setAllFollowUps(followUps);

    // Extract unique salesmen
    const salesmen = [...new Set(followUps.map(v => v.salesmanEmail))].filter(Boolean);
    setSalesmenList(salesmen);

    // Apply filter
    const filtered = salesmanFilter === "all"
      ? followUps
      : followUps.filter(v => v.salesmanEmail === salesmanFilter);

    const cats = categorizeFollowUps(filtered);
    setCategorized(cats);

    if (cats.overdue.length > 0) setActiveSection("overdue");
    else if (cats.today.length > 0) setActiveSection("today");

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSalesmanFilter = (salesman) => {
    setFilterSalesman(salesman);
    loadData(salesman);
  };

  const totalCount = Object.values(categorized).flat().length;

  return (
    <Layout>
      <div className="p-4 sm:p-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">📅 All Follow Ups</h1>
            <p className="text-gray-500 text-sm mt-1">
              {totalCount} total pending follow-ups
            </p>
          </div>

          {/* Salesman Filter */}
          <select
            value={filterSalesman}
            onChange={(e) => handleSalesmanFilter(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="all">All Salesmen</option>
            {salesmenList.map(s => (
              <option key={s} value={s}>{s.split("@")[0]}</option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
              {SECTIONS.map(section => (
                <button
                  key={section.key}
                  onClick={() => setActiveSection(section.key)}
                  className={`p-3 rounded-2xl text-center border-2 transition
                    ${activeSection === section.key
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-100 bg-white hover:border-blue-300"}`}>
                  <p className={`text-2xl font-bold
                    ${section.key === "overdue" ? "text-red-600" :
                    section.key === "today" ? "text-orange-500" :
                    section.key === "tomorrow" ? "text-yellow-600" :
                    section.key === "thisWeek" ? "text-blue-600" :
                    "text-gray-500"}`}>
                    {categorized[section.key].length}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{section.label}</p>
                </button>
              ))}
            </div>

            {/* Follow Up List */}
            {SECTIONS.map(section => (
              activeSection === section.key && (
                <div key={section.key}>
                  <h2 className="text-lg font-bold text-gray-700 mb-4">
                    {section.label} — {categorized[section.key].length} follow-ups
                  </h2>
                  {categorized[section.key].length === 0 ? (
                    <div className="text-center mt-20 text-gray-400">
                      <p className="text-5xl mb-3">🎉</p>
                      <p>No follow-ups in this category!</p>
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
                            showSalesman={true}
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