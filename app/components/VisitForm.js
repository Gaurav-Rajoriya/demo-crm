"use client";

import { useState } from "react";
import { saveVisit, convertToBase64 } from "@/services/visitService";
import { auth } from "@/lib/auth";

const PRODUCTS = ["Italian Marble", "Granite", "Onyx", "Ceramic Tiles"];
const CATEGORIES = ["Architect", "Contractor", "Interior Design", "Builder"];
const PROJECT_TYPES = [
  "Mall", "5-Star Hotel", "Railway Project",
  "Commercial", "Farm House", "Kothi",
  "Apartment", "Tower"
];
const PROJECT_CITIES = ["Gurgaon", "Delhi", "Noida", "Mumbai", "Bangalore", "Other"];
const STATUS_OPTIONS = [
  { value: "visited", label: "Visited " },
  { value: "interested", label: "Interested " },
  { value: "not_interested", label: "Not Interested " },
  { value: "follow_up", label: "Follow Up " },
];
const PROJECT_STATUS = ["Planning", "Under Construction", "Nearly Complete", "On Hold"];

export default function VisitForm({ lead, checkInTime, onClose, onSaved }) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Projects list — multiple projects add kar sakte hain
  const [projects, setProjects] = useState([
    { id: 1, name: "", city: "", type: "", status: "Under Construction", budget: "" }
  ]);

  const [form, setForm] = useState({
    senderName: "",
    prospectName: "",
    companyName: "",
    prospectAddress: lead?.address || "",
    contactNo: "",
    alternateContact: "",
    category: "",
    products: [],
    notes: "",
    status: "visited",
    followUpDate: "",
  });

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const toggleProduct = (product) => {
    setForm((p) => ({
      ...p,
      products: p.products.includes(product)
        ? p.products.filter((x) => x !== product)
        : [...p.products, product],
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Project functions
  const addProject = () => {
    setProjects([...projects, {
      id: Date.now(),
      name: "", city: "", type: "", status: "Under Construction", budget: ""
    }]);
  };

  const removeProject = (id) => {
    if (projects.length === 1) return;
    setProjects(projects.filter(p => p.id !== id));
  };

  const updateProject = (id, field, value) => {
    setProjects(projects.map(p =>
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const handleSubmit = async () => {
    if (!form.prospectName || !form.category || form.products.length === 0) {
      alert("Prospect Name, Category or Product are mandatory !");
      return;
    }

    setSaving(true);
    const user = auth.currentUser;
    const checkOutTime = new Date().toISOString();

    // Image base64 convert
    let imageUrl = null;
    if (imageFile) {
      try {
        imageUrl = await convertToBase64(imageFile);
      } catch (err) {
        console.log("Image convert error:", err);
      }
    }

    // Sirf filled projects save karo
    const filledProjects = projects.filter(p => p.name || p.city || p.type);

    const result = await saveVisit({
      senderName: form.senderName,
      prospectName: form.prospectName,
      companyName: form.companyName,
      prospectAddress: form.prospectAddress,
      contactNo: form.contactNo,
      alternateContact: form.alternateContact,
      leadId: lead?.id || null,
      leadName: lead?.name || form.prospectName,
      leadCategory: form.category,
      leadAddress: form.prospectAddress,
      category: form.category,
      products: form.products,
      notes: form.notes,
      status: form.status,
      followUpDate: form.followUpDate,
      checkInTime,
      checkOutTime,
      projects: filledProjects,
      totalProjects: filledProjects.length,
      salesmanId: user?.uid || "unknown",
      salesmanEmail: user?.email || "unknown",
      imageUrl: imageUrl,
    });

    setSaving(false);

    if (result.success) {
      setSaved(true);
      setTimeout(() => {
        onSaved?.();
        onClose?.();
      }, 1500);
    } else {
      alert("Visit not saved !");
    }
  };

  return (
    <div className="bg-white rounded-t-3xl shadow-2xl border-t-4 border-blue-600 p-6 max-h-[85vh] overflow-y-auto">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800">
            {step === 1 ? "👤 Prospect Details" :
              step === 2 ? "🏗️ Projects Details" : "📋 Visit Details"}
          </h2>
          <p className="text-xs text-gray-500">
            ⏰ Check-in: {new Date(checkInTime).toLocaleTimeString("en-IN")}
          </p>
        </div>
        <button onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-2xl font-bold">×</button>
      </div>

      {/* Step Indicator — 3 steps */}
      <div className="flex gap-2 mb-6">
        {[1, 2, 3].map((s) => (
          <div key={s} className={`flex-1 h-1.5 rounded-full transition
            ${step >= s ? "bg-blue-600" : "bg-gray-200"}`} />
        ))}
      </div>

      {/* STEP 1 — Prospect Details */}
      {step === 1 && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Sender Name</label>
              <input value={form.senderName}
                onChange={(e) => update("senderName", e.target.value)}
                placeholder="your Name"
                className="w-full  text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Prospect Name *</label>
              <input value={form.prospectName}
                onChange={(e) => update("prospectName", e.target.value)}
                placeholder="Client Name"
                className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Company Name</label>
            <input value={form.companyName}
              onChange={(e) => update("companyName", e.target.value)}
              placeholder="Company Name"
              className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Prospect Address</label>
            <input value={form.prospectAddress}
              onChange={(e) => update("prospectAddress", e.target.value)}
              placeholder="Address"
              className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Contact No. *</label>
              <input value={form.contactNo} type="tel"
                onChange={(e) => update("contactNo", e.target.value)}
                placeholder="9876543210"
                className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Alternate Contact</label>
              <input value={form.alternateContact} type="tel"
                onChange={(e) => update("alternateContact", e.target.value)}
                placeholder="9876543211"
                className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <button onClick={() => setStep(2)}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition mt-2">
           Next → Projects
          </button>
        </div>
      )}

      {/* STEP 2 — Projects Details */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm font-bold text-gray-700">
              🏗️ Current Projects ({projects.length})
            </p>
            <button onClick={addProject}
              className="bg-blue-50 text-blue-600 text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-blue-100 transition">
              +  Add Project
            </button>
          </div>

          {projects.map((project, index) => (
            <div key={project.id}
              className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50">

              <div className="flex justify-between items-center">
                <p className="text-xs font-bold text-gray-600">
                  Project {index + 1}
                </p>
                {projects.length > 1 && (
                  <button onClick={() => removeProject(project.id)}
                    className="text-red-400 hover:text-red-600 text-xs">
                    ✕ Remove
                  </button>
                )}
              </div>

              {/* Project Name */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Project Name</label>
                <input
                  value={project.name}
                  onChange={(e) => updateProject(project.id, "name", e.target.value)}
                  placeholder="Project Name"
                  className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* City */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">City / Location</label>
                  <select
                    value={project.city}
                    onChange={(e) => updateProject(project.id, "city", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option value="">Select City</option>
                    {PROJECT_CITIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Project Type */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Project Type</label>
                  <select
                    value={project.type}
                    onChange={(e) => updateProject(project.id, "type", e.target.value)}
                    className="w-full border text-gray-800 border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option value="">Select Type</option>
                    {PROJECT_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* Project Status */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Project Status</label>
                  <select
                    value={project.status}
                    onChange={(e) => updateProject(project.id, "status", e.target.value)}
                    className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    {PROJECT_STATUS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Budget */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Approx Budget</label>
                  <input
                    value={project.budget}
                    onChange={(e) => updateProject(project.id, "budget", e.target.value)}
                    placeholder="e.g. 50 Lac"
                    className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
                </div>
              </div>
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep(1)}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition">
              ← Previous
            </button>
            <button onClick={() => setStep(3)}
              className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">
               Next → Visit Details
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — Visit Details */}
      {step === 3 && (
        <div className="space-y-4">

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-2 block">Category *</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => update("category", cat)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border transition
                    ${form.category === cat
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"}`}>
                  {cat === "Architect" ? "🟢" :
                    cat === "Contractor" ? "🟠" :
                      cat === "Interior Design" ? "🟡" : "🟤"} {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-2 block">
              Products * (multiple select)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PRODUCTS.map((p) => (
                <button key={p} onClick={() => toggleProduct(p)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border transition
                    ${form.products.includes(p)
                      ? "bg-green-600 text-white border-green-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-green-400"}`}>
                  {form.products.includes(p) ? "✅" : "○"} {p}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-2 block">Status</label>
            <select value={form.status}
              onChange={(e) => update("status", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              Notes
            </label>
            <textarea rows={3} value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="What was discussed with the client...."
              className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* Image Upload */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              📸 Photo Upload (optional)
            </label>
            <input type="file" accept="image/*" onChange={handleImageChange}
              className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-medium hover:file:bg-blue-100" />
            {imagePreview && (
              <img src={imagePreview} alt="Preview"
                className="mt-2 w-full h-32 object-cover rounded-lg border" />
            )}
          </div>

          {/* Follow Up */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              📅 Follow-up Date
            </label>
            <input type="date" value={form.followUpDate}
              onChange={(e) => update("followUpDate", e.target.value)}
              className="w-full text-gray-800 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button onClick={() => setStep(2)}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition">
              ← previous
            </button>
            <button onClick={handleSubmit} disabled={saving}
              className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50">
              {saving ? "its saving..." : saved ? "✅ Saved!" : "💾 Save Visit"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}