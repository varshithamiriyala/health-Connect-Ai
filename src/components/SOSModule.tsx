import React, { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { Phone, ShieldAlert, MapPin, CheckCircle, RefreshCw, AlertTriangle, Play, X } from "lucide-react";

interface SOSModuleProps {
  user: UserProfile;
}

export default function SOSModule({ user }: SOSModuleProps) {
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [simulatedGPS, setSimulatedGPS] = useState<{ lat: number; lng: number } | null>(null);
  const [smsSent, setSmsSent] = useState(false);

  useEffect(() => {
    let timer: any;
    if (isCountingDown && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (isCountingDown && countdown === 0) {
      setIsCountingDown(false);
      triggerSOS();
    }
    return () => clearTimeout(timer);
  }, [isCountingDown, countdown]);

  const handleStartSOS = () => {
    setCountdown(3);
    setIsCountingDown(true);
    setSmsSent(false);
  };

  const handleCancelSOS = () => {
    setIsCountingDown(false);
    setCountdown(3);
  };

  const triggerSOS = () => {
    setIsSOSActive(true);
    // Fetch simulated GPS coordinate
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setSimulatedGPS({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          setSimulatedGPS({ lat: 37.7749, lng: -122.4194 }); // default San Francisco
        }
      );
    } else {
      setSimulatedGPS({ lat: 37.7749, lng: -122.4194 });
    }

    // Simulate SMS dispatching
    setTimeout(() => {
      setSmsSent(true);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6 text-center" id="sos_container">
      {!isCountingDown && !isSOSActive ? (
        <div className="my-auto space-y-6">
          <div className="mx-auto w-24 h-24 rounded-full bg-red-100 flex items-center justify-center border-4 border-red-50 text-red-600 shadow-lg animate-pulse">
            <ShieldAlert size={48} />
          </div>

          <div>
            <h2 className="text-xl font-black text-slate-800">EMERGENCY SOS</h2>
            <p className="text-xs text-slate-400 mt-1 max-w-[85%] mx-auto leading-relaxed">
              One-tap coordinates transmission, simulated ambulance calls, and paramedic lock-screen medical briefings.
            </p>
          </div>

          <div className="px-4 py-3 bg-amber-50 rounded-xl border border-amber-200 text-[10.5px] text-amber-700 font-medium leading-relaxed max-w-[90%] mx-auto flex items-start gap-2 text-left">
            <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-500" />
            <span>
              Tapping the panic button below will initialize a critical emergency loop. Always keep your contacts verified.
            </span>
          </div>

          <button
            onClick={handleStartSOS}
            id="emergency_sos_btn"
            className="w-44 h-44 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 text-white font-black text-xl shadow-2xl hover:brightness-105 active:scale-95 transition-all mx-auto flex flex-col items-center justify-center border-8 border-red-100 cursor-pointer"
          >
            <span className="text-2xl tracking-widest block">SOS</span>
            <span className="text-[10px] font-medium block uppercase tracking-wider mt-1.5">Press to Trigger</span>
          </button>
        </div>
      ) : isCountingDown ? (
        <div className="my-auto space-y-6">
          <div className="text-7xl font-black text-red-600 animate-ping">
            {countdown}
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-800">Critical Countdown Active</h3>
            <p className="text-xs text-slate-400 mt-1">Transmitting medical cards in {countdown} seconds...</p>
          </div>

          <button
            onClick={handleCancelSOS}
            className="bg-slate-800 text-white font-bold px-6 py-2.5 rounded-full text-xs hover:bg-slate-900 transition flex items-center gap-1 mx-auto cursor-pointer"
          >
            <X size={14} /> Cancel SOS Immediately
          </button>
        </div>
      ) : (
        /* SOS IS ACTIVE - LOCK SCREEN MEDICAL PROFILE BRIEFING FOR PARAMEDICS */
        <div className="space-y-4 animate-scaleUp">
          <div className="bg-red-600 text-white rounded-2xl p-4 shadow-lg text-left relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10">
              <ShieldAlert size={120} />
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></span>
              <span className="text-[10px] uppercase font-bold tracking-widest">🚨 Emergency SOS Active</span>
            </div>
            <h3 className="text-lg font-black mt-1">Medical Brief for First Responders</h3>
            <p className="text-[11px] text-red-100 mt-1">Paramedic emergency lock-screen override active.</p>
          </div>

          {/* Core Emergency Vital Info Card */}
          <div className="bg-white rounded-2xl border border-red-200 p-4 text-left shadow-sm space-y-4">
            <div className="grid grid-cols-2 gap-3 border-b border-slate-50 pb-3">
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Patient Identity</span>
                <span className="text-xs font-black text-slate-800 block">{user.name}</span>
                <span className="text-[10px] text-slate-500 font-medium block">{user.phone}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Blood Group Type</span>
                <span className="text-sm font-extrabold text-red-600 flex items-center gap-1 bg-red-50 px-2 py-0.5 rounded-lg w-max mt-0.5">
                  🩸 {user.bloodGroup}
                </span>
              </div>
            </div>

            {/* Allergies & Medicines list */}
            <div className="space-y-2.5 border-b border-slate-50 pb-3">
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Severe Drug Allergies</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {user.allergies.length === 0 ? (
                    <span className="text-xs text-slate-500 font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">No known allergies</span>
                  ) : (
                    user.allergies.map((a) => (
                      <span key={a} className="bg-orange-50 text-orange-700 border border-orange-100 font-bold text-[10px] px-2 py-0.5 rounded-full">
                        ⚠️ {a}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Regular Medications</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {user.medications.length === 0 ? (
                    <span className="text-xs text-slate-500 font-medium bg-slate-50 px-2 py-0.5 rounded-full">No daily medicines declared</span>
                  ) : (
                    user.medications.map((m) => (
                      <span key={m} className="bg-purple-50 text-purple-700 border border-purple-100 font-bold text-[10px] px-2 py-0.5 rounded-full">
                        💊 {m}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Chronic Conditions</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {user.chronicDiseases.length === 0 ? (
                    <span className="text-xs text-slate-500 font-medium bg-slate-50 px-2 py-0.5 rounded-full">None</span>
                  ) : (
                    user.chronicDiseases.map((d) => (
                      <span key={d} className="bg-red-50 text-red-700 border border-red-100 font-bold text-[10px] px-2 py-0.5 rounded-full">
                        ❤️ {d}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Emergency Guardian Contact</span>
              <div className="mt-1 flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-50 border p-2 rounded-xl">
                <span>{user.emergencyContactName}</span>
                <span className="text-blue-600 flex items-center gap-0.5">
                  <Phone size={12} /> {user.emergencyContactPhone}
                </span>
              </div>
            </div>
          </div>

          {/* Telemetry Tracking Status */}
          <div className="bg-white rounded-2xl border p-4 text-left space-y-2.5 shadow-sm">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Dispatches & Geolocation Tracking</span>
            
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Ambulance Call Status:</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <RefreshCw size={12} className="animate-spin" /> Dialing emergency services...
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">GPS Coordinates Transmitted:</span>
                <span className="text-slate-800 font-mono font-bold flex items-center gap-1">
                  <MapPin size={12} className="text-red-500 animate-bounce" />
                  {simulatedGPS ? `${simulatedGPS.lat.toFixed(4)}°, ${simulatedGPS.lng.toFixed(4)}°` : "Locating..."}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">SOS Guardian Text Alert:</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  {smsSent ? (
                    <>
                      <CheckCircle size={12} /> SMS sent to {user.emergencyContactName}
                    </>
                  ) : (
                    <>
                      <RefreshCw size={12} className="animate-spin" /> Transmitting SMS packet...
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsSOSActive(false)}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-xl py-2.5 text-xs font-bold transition cursor-pointer"
          >
            Dismiss SOS & Restore App
          </button>
        </div>
      )}
    </div>
  );
}
