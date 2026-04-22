"use client";

const STATUS_COLORS = {
  overdue: "border-l-red-500 bg-red-50",
  today: "border-l-orange-500 bg-orange-50",
  tomorrow: "border-l-yellow-500 bg-yellow-50",
  thisWeek: "border-l-blue-400 bg-blue-50",
  upcoming: "border-l-gray-300 bg-white",
};

const BADGE_COLORS = {
  overdue: "bg-red-100 text-red-700",
  today: "bg-orange-100 text-orange-700",
  tomorrow: "bg-yellow-100 text-yellow-700",
  thisWeek: "bg-blue-100 text-blue-700",
  upcoming: "bg-gray-100 text-gray-600",
};

const BADGE_LABELS = {
  overdue: "🚨 Overdue",
  today: "🔥 Today",
  tomorrow: "⚠️ Tomorrow",
  thisWeek: "📅 This Week",
  upcoming: "🕐 Upcoming",
};

export default function FollowUpCard({ visit, type, showSalesman = false }) {
  const handleCall = (no) => {
    if (no) window.location.href = `tel:${no}`;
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
    <div className={`rounded-2xl shadow border-l-4 p-4 sm:p-5 ${STATUS_COLORS[type]}`}>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-800 text-base">
              {visit.prospectName || visit.leadName}
            </h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${BADGE_COLORS[type]}`}>
              {BADGE_LABELS[type]}
            </span>
          </div>
          <p className="text-gray-500 text-xs mt-0.5">{visit.companyName}</p>
          <p className="text-gray-400 text-xs">📍 {visit.prospectAddress || "—"}</p>
          <p className="text-gray-400 text-xs">
            📞 {visit.contactNo}
            {visit.alternateContact && ` / ${visit.alternateContact}`}
          </p>
          {showSalesman && (
            <p className="text-gray-400 text-xs">
              👤 {visit.salesmanEmail?.split("@")[0] || "Unknown"}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          <p className="text-sm font-bold text-gray-700">
            📅 {visit.followUpDate}
          </p>
          {visit.category && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full capitalize">
              {visit.category}
            </span>
          )}
        </div>
      </div>

      {/* Products */}
      {visit.products?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {visit.products.map(p => (
            <span key={p}
              className="bg-white text-blue-700 border border-blue-100 text-xs px-2 py-0.5 rounded-full">
              🪨 {p}
            </span>
          ))}
        </div>
      )}

      {/* Notes */}
      {visit.notes && (
        <p className="text-gray-600 text-sm mb-3 bg-white rounded-lg p-2 border">
          💬 {visit.notes}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 flex-wrap">
        {visit.contactNo && (
          <button
            onClick={() => handleCall(visit.contactNo)}
            className="bg-green-600 text-white text-xs px-4 py-2 rounded-xl font-medium hover:bg-green-700 transition">
            📞 Call Now
          </button>
        )}
        {visit.alternateContact && (
          <button
            onClick={() => handleCall(visit.alternateContact)}
            className="bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-2 rounded-xl font-medium hover:bg-green-100 transition">
            📞 Alt. Call
          </button>
        )}
        {visit.prospectAddress && (
          <button
            onClick={() => handleLocation(visit.prospectAddress)}
            className="bg-blue-50 text-blue-700 border border-blue-200 text-xs px-3 py-2 rounded-xl font-medium hover:bg-blue-100 transition">
            📍 View Location
          </button>
        )}
      </div>
    </div>
  );
}