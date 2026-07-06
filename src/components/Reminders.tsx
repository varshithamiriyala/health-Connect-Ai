import React, { useState } from "react";
import { MedicineReminder } from "../types";
import { Bell, BellOff, Pill, Plus, Trash2, Clock, Check, AlertCircle, ShoppingBag } from "lucide-react";

interface RemindersProps {
  reminders: MedicineReminder[];
  onAddReminder: (reminder: MedicineReminder) => void;
  onToggleReminder: (id: string) => void;
  onRemoveReminder: (id: string) => void;
}

export default function Reminders({ reminders, onAddReminder, onToggleReminder, onRemoveReminder }: RemindersProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState<MedicineReminder["frequency"]>("Daily");
  const [timing, setTiming] = useState("08:00 AM");
  const [relationToFood, setRelationToFood] = useState<MedicineReminder["relationToFood"]>("After Food");
  const [refillCount, setRefillCount] = useState(10);

  // Notification simulation
  const [simulatedNotification, setSimulatedNotification] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) return;

    const newRem: MedicineReminder = {
      id: "rem_" + Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      dosage: dosage.trim(),
      frequency,
      timing,
      relationToFood,
      refillCount,
      isActive: true
    };

    onAddReminder(newRem);
    setName("");
    setDosage("");
    setShowAddForm(false);

    // Simulate instant alarm trigger
    setSimulatedNotification(`🔔 [HealthConnect AI Notification] Reminder added: Take ${newRem.name} (${newRem.dosage}) at ${newRem.timing}!`);
    setTimeout(() => setSimulatedNotification(null), 5000);
  };

  const triggerSimulateAlarm = (rem: MedicineReminder) => {
    setSimulatedNotification(`⏰ [Pill Reminder Alert] Time to take ${rem.name} (${rem.dosage}) - Take ${rem.relationToFood}!`);
    setTimeout(() => setSimulatedNotification(null), 5000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6" id="reminders_container">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">Medicine Reminders</h2>
          <p className="text-[10px] text-slate-400 font-medium">Never miss your medical schedules</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Notification Simulator Banner */}
      {simulatedNotification && (
        <div className="bg-slate-900 text-white rounded-xl p-3 mb-4 shadow-xl border border-slate-700 text-xs flex items-start gap-2.5 animate-slideDown z-30">
          <Bell className="text-yellow-400 shrink-0 mt-0.5 animate-bounce" size={16} />
          <div>
            <span className="font-bold block">Mobile Device Alarm Simulated</span>
            <p className="text-slate-300 mt-0.5">{simulatedNotification}</p>
          </div>
        </div>
      )}

      {/* Add Pill Form */}
      {showAddForm && (
        <form onSubmit={handleAdd} className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm mb-4 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2">
            <span className="text-xs font-bold text-slate-800">Add New Dosage</span>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 text-xs">Cancel</button>
          </div>

          <div className="space-y-2">
            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Pill Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Lipitor, Metformin"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Dosage</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 10mg, 1 tablet"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Alarm Time</label>
                <select
                  value={timing}
                  onChange={(e) => setTiming(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                >
                  {["07:00 AM", "08:30 AM", "12:00 PM", "01:30 PM", "06:00 PM", "08:00 PM", "09:30 PM"].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Schedule</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                >
                  <option value="Daily">Daily</option>
                  <option value="Twice Daily">Twice Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="As Needed">As Needed</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Food Relation</label>
                <select
                  value={relationToFood}
                  onChange={(e) => setRelationToFood(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                >
                  <option value="Before Food">Before Food</option>
                  <option value="After Food">After Food</option>
                  <option value="With Food">With Food</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Pill Count Left (Refill Alert)</label>
              <input
                type="number"
                value={refillCount}
                onChange={(e) => setRefillCount(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-xs font-bold hover:bg-blue-700 transition"
          >
            Schedule Alert Alarm
          </button>
        </form>
      )}

      {/* Reminders List */}
      <div className="space-y-3">
        {reminders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 italic bg-white rounded-xl border border-slate-100 shadow-sm">
            No medicine schedules active.
          </div>
        ) : (
          reminders.map((rem) => {
            const isLowStock = rem.refillCount <= 3;
            return (
              <div
                key={rem.id}
                className={`p-3.5 bg-white rounded-xl border transition-all flex items-start gap-3 shadow-sm ${
                  rem.isActive ? "border-slate-100" : "border-slate-200 opacity-60"
                }`}
              >
                <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${rem.isActive ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                  <Pill size={16} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 truncate">{rem.name}</span>
                    <button
                      onClick={() => onToggleReminder(rem.id)}
                      className="p-1 rounded-full text-slate-400 hover:text-blue-500 transition"
                      title={rem.isActive ? "Mute alert" : "Unmute alert"}
                    >
                      {rem.isActive ? <Bell size={14} className="text-blue-500" /> : <BellOff size={14} />}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-1 font-medium">
                    <Clock size={11} className="text-slate-400" />
                    <span>{rem.timing}</span>
                    <span>•</span>
                    <span>{rem.frequency}</span>
                    <span>•</span>
                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.25 rounded text-[9px] font-bold">
                      {rem.relationToFood}
                    </span>
                  </div>

                  {/* Refill warning */}
                  {isLowStock && rem.isActive && (
                    <div className="flex items-center gap-1 mt-2 text-[9px] text-red-600 font-bold bg-red-50 p-1 rounded border border-red-100">
                      <AlertCircle size={10} />
                      <span>Refill required! Only {rem.refillCount} pills left.</span>
                    </div>
                  )}

                  {/* Simulator alarm triggers */}
                  {rem.isActive && (
                    <div className="flex gap-2 mt-2 pt-2 border-t border-slate-50 justify-between items-center">
                      <button
                        onClick={() => triggerSimulateAlarm(rem)}
                        className="text-[9px] text-blue-600 hover:underline font-bold flex items-center gap-0.5"
                      >
                        ⚡ Test Alarms Now
                      </button>

                      <button
                        onClick={() => onRemoveReminder(rem.id)}
                        className="text-[9px] text-red-500 hover:text-red-700"
                        title="Delete Reminder"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Mock Refill Store Button */}
      <div className="mt-5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl p-3 flex items-center justify-between shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 block">Integrated e-Pharmacy</span>
          <span className="text-xs font-semibold">Low pill counts? Refill immediately</span>
        </div>
        <button className="bg-white/20 hover:bg-white/35 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition cursor-pointer">
          <ShoppingBag size={11} />
          Order Refills
        </button>
      </div>
    </div>
  );
}
