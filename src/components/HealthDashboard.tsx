import React, { useState } from "react";
import { HealthMetric, GamificationData } from "../types";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Heart, Activity, Droplet, Moon, Plus, AlertCircle, Scale, Flame, Trophy, CheckSquare, Square, Sparkles, Award } from "lucide-react";

interface HealthDashboardProps {
  metricsHistory: HealthMetric[];
  onAddMetric: (metric: HealthMetric) => void;
  gamification: GamificationData;
  onToggleGoal: (id: string) => void;
}

export default function HealthDashboard({ metricsHistory, onAddMetric, gamification, onToggleGoal }: HealthDashboardProps) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [weight, setWeight] = useState(65);
  const [heightCm, setHeightCm] = useState(170); // Needed for BMI
  const [systolic, setSystolic] = useState(120);
  const [diastolic, setDiastolic] = useState(80);
  const [sugar, setSugar] = useState(95);
  const [heartRate, setHeartRate] = useState(72);
  const [waterCups, setWaterCups] = useState(8);
  const [sleep, setSleep] = useState(7);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = new Date().toLocaleDateString("en-US", { weekday: "short" });
    
    const newMetric: HealthMetric = {
      date: todayStr,
      weight,
      bloodPressureSystolic: systolic,
      bloodPressureDiastolic: diastolic,
      bloodSugar: sugar,
      heartRate,
      waterIntakeCups: waterCups,
      sleepHours: sleep
    };

    onAddMetric(newMetric);
    setShowLogForm(false);
  };

  // BMI calculations
  const heightM = heightCm / 100;
  const bmi = weight / (heightM * heightM);
  
  const getBMICategory = (val: number) => {
    if (val < 18.5) return { label: "Underweight", color: "text-amber-500 bg-amber-50 border-amber-100" };
    if (val < 25) return { label: "Normal (Healthy)", color: "text-emerald-500 bg-emerald-50 border-emerald-100" };
    if (val < 30) return { label: "Overweight", color: "text-orange-500 bg-orange-50 border-orange-100" };
    return { label: "Obese (Consult Doctor)", color: "text-red-500 bg-red-50 border-red-100" };
  };

  const bmiCat = getBMICategory(bmi);

  // Gamification helper
  const completedGoalsCount = gamification.dailyGoals.filter(g => g.completed).length;
  const totalGoalsCount = gamification.dailyGoals.length;
  const questProgressPct = (completedGoalsCount / totalGoalsCount) * 100;

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-4 py-5" id="health_dashboard_container">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">Biometric Health Hub</h2>
          <p className="text-[10px] text-slate-400 font-medium font-mono">Weekly clinical logs & trend charts</p>
        </div>
        <button
          onClick={() => setShowLogForm(!showLogForm)}
          className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* GAMIFICATION INTERACTIVE DAILY MINI-QUEST BLOCK */}
      <div className="bg-white rounded-xl p-4 border border-indigo-100 shadow-sm mb-4 space-y-3.5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs">
            <Trophy size={15} className="text-yellow-500" />
            <span>Habit Quests & Streaks</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5 bg-orange-50 text-orange-600 border border-orange-100 px-2 py-0.5 rounded-full text-[10px] font-bold">
              <Flame size={12} className="animate-pulse" />
              <span>{gamification.streak}d Streak</span>
            </span>
            <span className="flex items-center gap-0.5 bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full text-[10px] font-bold">
              <Award size={12} />
              <span>Lvl {Math.floor(gamification.points / 50) + 1}</span>
            </span>
          </div>
        </div>

        {/* Mini progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
            <span>Today's Habit Progression</span>
            <span>{completedGoalsCount} of {totalGoalsCount} Done</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${questProgressPct}%` }}
            ></div>
          </div>
        </div>

        {/* Quick check goals list */}
        <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 max-h-28 overflow-y-auto">
          {gamification.dailyGoals.slice(0, 3).map((goal) => (
            <div key={goal.id} className="flex items-center justify-between text-[11px] font-medium py-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={() => onToggleGoal(goal.id)}
                  className={`shrink-0 transition ${goal.completed ? "text-emerald-500" : "text-slate-400 hover:text-indigo-500"}`}
                >
                  {goal.completed ? <CheckSquare size={14} fill="currentColor" className="text-white fill-emerald-500" /> : <Square size={14} />}
                </button>
                <span className={`truncate text-slate-700 ${goal.completed ? "line-through text-slate-400" : ""}`}>
                  {goal.title}
                </span>
              </div>
              <span className="text-[9px] text-slate-400 font-mono">+{goal.points} XP</span>
            </div>
          ))}
          {totalGoalsCount > 3 && (
            <button
              onClick={() => {
                // Change to profile view where all goals are displayed
                const viewProfileElement = document.querySelector('[title="Profile"]') as HTMLButtonElement;
                if (viewProfileElement) viewProfileElement.click();
              }}
              className="text-[9px] text-indigo-600 font-bold block mt-1 hover:underline"
            >
              See all {totalGoalsCount} daily health goals →
            </button>
          )}
        </div>

        <p className="text-[9px] text-slate-400 leading-normal bg-blue-50/50 p-1.5 rounded text-center">
          💡 <b>Pro Tip:</b> Logging water level, sleep hours, or vitals in this hub automatically checks off daily goals and earns bonus XP points!
        </p>
      </div>

      {/* Log Form */}
      {showLogForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm mb-4 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2">
            <span className="text-xs font-bold text-slate-800">Log Daily Vitals</span>
            <button type="button" onClick={() => setShowLogForm(false)} className="text-slate-400 text-xs">Cancel</button>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Weight (kg)</label>
                <input
                  type="number"
                  required
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Height (cm)</label>
                <input
                  type="number"
                  required
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">BP Systolic / Diastolic</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    required
                    value={systolic}
                    onChange={(e) => setSystolic(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 text-center"
                    placeholder="sys"
                  />
                  <span className="text-slate-400">/</span>
                  <input
                    type="number"
                    required
                    value={diastolic}
                    onChange={(e) => setDiastolic(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 text-center"
                    placeholder="dia"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Glucose Sugar (mg/dL)</label>
                <input
                  type="number"
                  required
                  value={sugar}
                  onChange={(e) => setSugar(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Heart (bpm)</label>
                <input
                  type="number"
                  required
                  value={heartRate}
                  onChange={(e) => setHeartRate(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Water (cups)</label>
                <input
                  type="number"
                  required
                  value={waterCups}
                  onChange={(e) => setWaterCups(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Sleep (hrs)</label>
                <input
                  type="number"
                  required
                  value={sleep}
                  onChange={(e) => setSleep(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
          >
            Save Vitals Log
          </button>
        </form>
      )}

      {/* BMI Calculator Card */}
      <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm mb-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Scale size={13} className="text-blue-500" /> BMI Body Mass Index
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-black text-slate-800">{bmi.toFixed(1)}</span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">kg / m² index</span>
          </div>
          <div className={`px-3 py-1.5 rounded-full border text-xs font-bold uppercase ${bmiCat.color}`}>
            {bmiCat.label}
          </div>
        </div>
        <p className="text-[9.5px] text-slate-500 leading-normal">
          Calculated based on weight of <b>{weight}kg</b> and height of <b>{heightCm}cm</b>. Ideal BMI ranges from 18.5 to 24.9.
        </p>
      </div>

      {/* Grid of Vitals Widgets */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Cardiovascular Panel */}
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Blood Pressure</span>
            <Heart size={14} className="text-red-500 shrink-0" />
          </div>
          <span className="text-base font-black text-slate-800">
            {metricsHistory[metricsHistory.length - 1]?.bloodPressureSystolic}/
            {metricsHistory[metricsHistory.length - 1]?.bloodPressureDiastolic}
          </span>
          <span className="text-[9px] text-slate-400 block font-mono">mmHg • Normal Range</span>
        </div>

        {/* Sugar Panel */}
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Blood Sugar</span>
            <Activity size={14} className="text-orange-500 shrink-0" />
          </div>
          <span className="text-base font-black text-slate-800">
            {metricsHistory[metricsHistory.length - 1]?.bloodSugar}
          </span>
          <span className="text-[9px] text-slate-400 block font-mono">mg/dL • Fasting sugar</span>
        </div>

        {/* Hydration Panel */}
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Water Level</span>
            <Droplet size={14} className="text-blue-500 shrink-0" />
          </div>
          <span className="text-base font-black text-slate-800">
            {metricsHistory[metricsHistory.length - 1]?.waterIntakeCups * 250} ml
          </span>
          <span className="text-[9px] text-slate-400 block font-mono">{metricsHistory[metricsHistory.length - 1]?.waterIntakeCups} of 8 cups</span>
        </div>

        {/* Sleep Panel */}
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Deep Sleep</span>
            <Moon size={14} className="text-indigo-500 shrink-0" />
          </div>
          <span className="text-base font-black text-slate-800">
            {metricsHistory[metricsHistory.length - 1]?.sleepHours} hrs
          </span>
          <span className="text-[9px] text-slate-400 block font-mono">Optimal rest index</span>
        </div>
      </div>

      {/* RECHARTS TRENDS GRAPH */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-100 shadow-sm mb-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Glucose & BP Clinical Trends</h3>
        
        <div className="h-44 w-full text-[9px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metricsHistory} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" domain={[60, 160]} />
              <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
              <Legend verticalAlign="top" height={24} iconType="circle" />
              <Line name="Blood Glucose" type="monotone" dataKey="bloodSugar" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
              <Line name="Systolic BP" type="monotone" dataKey="bloodPressureSystolic" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              <Line name="Diastolic BP" type="monotone" dataKey="bloodPressureDiastolic" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Water Hydration Bar chart */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Weekly Water Intake (Cups)</h3>
        
        <div className="h-32 w-full text-[9px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metricsHistory} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
              <Bar name="Cups of Water" dataKey="waterIntakeCups" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
