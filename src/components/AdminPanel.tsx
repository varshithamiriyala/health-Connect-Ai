import React, { useState } from "react";
import { Hospital } from "../types";
import { Settings, ShieldCheck, Plus, CheckCircle, RefreshCw, BarChart2, Server, Globe } from "lucide-react";

interface AdminPanelProps {
  onAddHospital?: (hosp: Hospital) => void;
}

export default function AdminPanel({ onAddHospital }: AdminPanelProps) {
  const [hospName, setHospName] = useState("");
  const [address, setAddress] = useState("");
  const [specialty, setSpecialty] = useState("General Medicine");
  const [type, setType] = useState<"Private" | "Government">("Private");
  const [consultationFee, setConsultationFee] = useState(80);
  const [isSuccess, setIsSuccess] = useState(false);

  // Administrative verification simulator
  const [doctorToVerify, setDoctorToVerify] = useState("");
  const [verificationLog, setVerificationLog] = useState<string[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleRegisterHospital = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospName.trim() || !address.trim()) return;

    const newHosp: Hospital = {
      id: "hosp_" + Math.random().toString(36).substr(2, 9),
      name: hospName.trim(),
      specialties: [specialty, "Emergency"],
      address: address.trim(),
      location: { lat: 37.7749 + (Math.random() - 0.5) * 0.05, lng: -122.4194 + (Math.random() - 0.5) * 0.05 },
      rating: 4.5,
      consultationFee,
      insuranceAccepted: ["UnitedHealth", "BlueShield"],
      type,
      isOpenNow: true,
      phone: "+1 (555) 000-1111",
      isVerified: true,
      distanceKm: Math.round((0.5 + Math.random() * 4) * 10) / 10,
      travelTimeMin: Math.round((3 + Math.random() * 15))
    };

    if (onAddHospital) {
      onAddHospital(newHosp);
    }

    setIsSuccess(true);
    setHospName("");
    setAddress("");
    setTimeout(() => {
      setIsSuccess(false);
    }, 2000);
  };

  const handleVerifyDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorToVerify.trim()) return;

    setIsVerifying(true);
    setTimeout(() => {
      setVerificationLog([
        `✅ Verified NPI & License credentials for: ${doctorToVerify.trim()}`,
        ...verificationLog
      ]);
      setDoctorToVerify("");
      setIsVerifying(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6" id="admin_container">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
          <Settings size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800">Admin Console</h2>
          <p className="text-[10px] text-slate-400 font-medium">Register clinics & verify clinical credentials</p>
        </div>
      </div>

      {/* Telemetry Dashboard Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4 text-left">
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-1">
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">API Connections</span>
          <span className="text-sm font-extrabold text-slate-800 flex items-center gap-1">
            <Server size={14} className="text-blue-500" /> Live (HTTPS proxy)
          </span>
        </div>

        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-1">
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">AI Engines Online</span>
          <span className="text-sm font-extrabold text-emerald-600 flex items-center gap-1">
            <Globe size={14} className="text-emerald-500" /> Gemini-2.5-Flash
          </span>
        </div>
      </div>

      {/* Register Hospital */}
      <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm mb-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Plus size={13} className="text-blue-500" /> Register New Clinical Facility
        </h3>

        {isSuccess ? (
          <div className="py-4 text-center">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-2 mx-auto">
              <CheckCircle size={20} />
            </div>
            <h4 className="text-xs font-bold text-slate-800">Hospital Registered!</h4>
            <p className="text-[10px] text-slate-400">Location added to Google Maps directory</p>
          </div>
        ) : (
          <form onSubmit={handleRegisterHospital} className="space-y-3 text-left">
            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Facility Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Hope Wellness Hospital"
                value={hospName}
                onChange={(e) => setHospName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Street Address</label>
              <input
                type="text"
                required
                placeholder="e.g. 500 Central Ave"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Prime Specialty</label>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none font-semibold text-slate-700"
                >
                  <option value="General Medicine">General Medicine</option>
                  <option value="Cardiologist">Cardiologist</option>
                  <option value="Dermatologist">Dermatologist</option>
                  <option value="Gynecologist">Gynecologist</option>
                  <option value="Pediatrician">Pediatrician</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none font-semibold text-slate-700"
                >
                  <option value="Private">Private</option>
                  <option value="Government">Government</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Consultation Fee ($)</label>
              <input
                type="number"
                value={consultationFee}
                onChange={(e) => setConsultationFee(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2 text-xs font-bold transition cursor-pointer"
            >
              Add Hospital to Directory
            </button>
          </form>
        )}
      </div>

      {/* Verify Doctor */}
      <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <ShieldCheck size={13} className="text-emerald-500" /> Verify Practitioner Credentials
        </h3>

        <form onSubmit={handleVerifyDoctor} className="flex gap-2 text-left">
          <input
            type="text"
            required
            placeholder="Doctor's name or Lic #..."
            value={doctorToVerify}
            onChange={(e) => setDoctorToVerify(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
          />
          <button
            type="submit"
            disabled={isVerifying || !doctorToVerify.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
          >
            {isVerifying ? <RefreshCw size={12} className="animate-spin" /> : "Verify"}
          </button>
        </form>

        {verificationLog.length > 0 && (
          <div className="pt-2 border-t border-slate-50">
            <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Audit Logs</span>
            <div className="max-h-24 overflow-y-auto space-y-1 text-left">
              {verificationLog.map((log, idx) => (
                <div key={idx} className="bg-slate-50 p-1.5 rounded text-[10px] text-slate-600 border border-slate-100 font-mono truncate">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
