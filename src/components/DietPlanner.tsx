import React, { useState } from "react";
import { DietRecommendationResult } from "../types";
import { Apple, CheckCircle, Ban, AlertCircle, RefreshCw, Flame, Droplet, Dumbbell, ShieldCheck } from "lucide-react";

const CLINICAL_PROFILES = [
  { id: "Diabetes", name: "Diabetes Management" },
  { id: "Hypertension (BP)", name: "Hypertension (High BP)" },
  { id: "High Cholesterol", name: "High Cholesterol" },
  { id: "Pregnancy", name: "Pregnancy Nutrition" },
  { id: "Kidney Disease", name: "Kidney Disease Care" },
  { id: "Weight Gain", name: "Weight Gain Goal" },
  { id: "Weight Loss", name: "Weight Loss Goal" }
];

export default function DietPlanner() {
  const [selectedCondition, setSelectedCondition] = useState("Diabetes");
  const [weightGoal, setWeightGoal] = useState("Maintain Weight");
  const [extraNotes, setExtraNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DietRecommendationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateDiet = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/gemini/diet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          condition: selectedCondition,
          weightGoal,
          extraNotes
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || "Failed to generate specialized diet.");
      }
    } catch (err: any) {
      setError(err.message || "A networking error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6" id="diet_planner_container">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
          <Apple size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800">Personalized Diet Planner</h2>
          <p className="text-[10px] text-slate-400 font-medium">Therapeutic recipes & food bounds</p>
        </div>
      </div>

      {/* Input Options Card */}
      <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
        <div>
          <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">1. Choose Health Conditions</label>
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500 text-slate-800 font-semibold"
          >
            {CLINICAL_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">2. Target Goal</label>
            <select
              value={weightGoal}
              onChange={(e) => setWeightGoal(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500 text-slate-800 font-semibold"
            >
              <option value="Maintain Weight">Maintain Weight</option>
              <option value="Burn Fat / Calorie Deficit">Weight Loss</option>
              <option value="Bulk Up / Calorie Surplus">Weight Gain</option>
              <option value="Lean Muscle Building">Build Muscle</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">3. Custom Preferences</label>
            <input
              type="text"
              placeholder="e.g. Vegetarian, No peanuts..."
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800 placeholder-slate-400"
            />
          </div>
        </div>

        <button
          onClick={handleGenerateDiet}
          disabled={isLoading}
          className="w-full bg-emerald-600 text-white rounded-xl py-2.5 text-xs font-bold hover:bg-emerald-700 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw size={14} className="animate-spin" />
              Compiling Therapeutic Diet...
            </>
          ) : (
            "Generate Meal Schedule"
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs flex items-start gap-2">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Generated Diet Result Panel */}
      {result && (
        <div className="mt-4 space-y-4 animate-fadeIn" id="diet_results">
          {/* Vitals Summary Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Flame size={16} />
              </div>
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Est. Calories</span>
                <span className="text-sm font-black text-slate-800">{result.calories} kcal / day</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Droplet size={16} />
              </div>
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Fluid Intake</span>
                <span className="text-sm font-black text-slate-800">{result.waterIntakeLiters} Liters</span>
              </div>
            </div>
          </div>

          {/* Foods allowed / Foods prohibited lists */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block flex items-center gap-1">
                <CheckCircle size={12} /> Foods to Eat
              </span>
              <ul className="text-[10px] text-slate-600 space-y-1 list-disc list-inside leading-relaxed">
                {result.foodsToEat.map((food, i) => <li key={i}>{food}</li>)}
              </ul>
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block flex items-center gap-1">
                <Ban size={12} /> Foods to Avoid
              </span>
              <ul className="text-[10px] text-slate-600 space-y-1 list-disc list-inside leading-relaxed">
                {result.foodsToAvoid.map((food, i) => <li key={i}>{food}</li>)}
              </ul>
            </div>
          </div>

          {/* Meal schedule table */}
          <div className="bg-white rounded-xl overflow-hidden border border-slate-100 shadow-sm">
            <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hourly Meal Schedule</span>
              <span className="text-[9px] text-slate-500 font-bold">1-Day Cycle</span>
            </div>

            <div className="divide-y divide-slate-100">
              {result.mealPlan.map((meal, idx) => (
                <div key={idx} className="p-3 space-y-1 hover:bg-slate-50/30 transition">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{meal.mealTime}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800">{meal.description}</p>
                  <p className="text-[10px] text-slate-500 italic">"Benefit: {meal.benefit}"</p>
                </div>
              ))}
            </div>
          </div>

          {/* Coaching advice */}
          <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-2 flex items-start gap-3">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg shrink-0 mt-0.5">
              <Dumbbell size={16} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Lifestyle & Exercise Coaching</span>
              <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">{result.lifestyleAdvice}</p>
            </div>
          </div>

          {/* Clinical Disclaimer */}
          <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-[9px] text-slate-500 leading-relaxed flex items-start gap-1.5">
            <ShieldCheck size={14} className="text-slate-400 shrink-0 mt-0.5" />
            <span>{result.disclaimer}</span>
          </div>
        </div>
      )}
    </div>
  );
}
