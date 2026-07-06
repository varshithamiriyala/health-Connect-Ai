import React, { useState, useEffect } from "react";
import { UserProfile, Appointment, MedicineReminder, HealthMetric, GamificationData, Badge } from "./types";
import {
  Heart,
  Stethoscope,
  MapPin,
  FileText,
  Activity,
  User,
  Settings,
  ShieldCheck,
  PhoneCall,
  Bell,
  Calendar,
  Layers,
  ChevronRight,
  Droplet,
  Flame,
  Search,
  Sparkles,
  Info,
  Trophy,
  Award,
  Bot,
  Apple
} from "lucide-react";

// Import custom sub-modules
import ProfileAuth from "./components/ProfileAuth";
import SymptomChecker from "./components/SymptomChecker";
import HospitalFinder from "./components/HospitalFinder";
import ReportScanner from "./components/ReportScanner";
import Reminders from "./components/Reminders";
import DietPlanner from "./components/DietPlanner";
import HealthDashboard from "./components/HealthDashboard";
import SOSModule from "./components/SOSModule";
import AdminPanel from "./components/AdminPanel";
import AIChatbot from "./components/AIChatbot";
import WellnessHub from "./components/WellnessHub";

// Import gamification helper engine
import { INITIAL_GAMIFICATION_DATA, checkAndUnlockBadges } from "./lib/gamification";

// Initial standard states
const INITIAL_USER: UserProfile = {
  name: "Varshitha Miriyala",
  email: "varshithamiriyala28@gmail.com",
  phone: "+1 (555) 381-0294",
  bloodGroup: "O+",
  allergies: ["Penicillin", "Sulfa Drugs"],
  chronicDiseases: ["Mild Asthma", "Hypertension"],
  medications: ["Albuterol Inhaler as needed", "Lisinopril 10mg"],
  emergencyContactName: "Amrita Miriyala",
  emergencyContactPhone: "+1 (555) 902-8371",
  isAuthenticated: true
};

const INITIAL_BOOKINGS: Appointment[] = [
  {
    id: "book_1",
    hospitalName: "Metropolitan Cardiac Care Center",
    doctorName: "Dr. Allen Vance, FACC",
    specialty: "Cardiologist",
    date: "2026-07-15",
    time: "10:30 AM",
    status: "Confirmed"
  },
  {
    id: "book_2",
    hospitalName: "Radiant Dermatology Clinic",
    doctorName: "Dr. Chloe Ross, MD",
    specialty: "Dermatologist",
    date: "2026-06-20",
    time: "02:00 PM",
    status: "Completed"
  }
];

const INITIAL_REMINDERS: MedicineReminder[] = [
  {
    id: "rem_1",
    name: "Lisinopril (Blood Pressure)",
    dosage: "10mg (1 Pill)",
    frequency: "Daily",
    timing: "08:30 AM",
    relationToFood: "After Food",
    refillCount: 8,
    isActive: true
  },
  {
    id: "rem_2",
    name: "Albuterol Asthma Inhaler",
    dosage: "2 Puffs",
    frequency: "As Needed",
    timing: "12:00 PM",
    relationToFood: "Before Food",
    refillCount: 2, // Low stock, triggers alert
    isActive: true
  }
];

const INITIAL_METRICS: HealthMetric[] = [
  { date: "Mon", weight: 65, bloodPressureSystolic: 122, bloodPressureDiastolic: 81, bloodSugar: 92, heartRate: 71, waterIntakeCups: 6, sleepHours: 7.2 },
  { date: "Tue", weight: 65.1, bloodPressureSystolic: 119, bloodPressureDiastolic: 79, bloodSugar: 96, heartRate: 68, waterIntakeCups: 8, sleepHours: 6.8 },
  { date: "Wed", weight: 64.9, bloodPressureSystolic: 125, bloodPressureDiastolic: 83, bloodSugar: 104, heartRate: 74, waterIntakeCups: 7, sleepHours: 7.5 },
  { date: "Thu", weight: 64.8, bloodPressureSystolic: 120, bloodPressureDiastolic: 80, bloodSugar: 94, heartRate: 70, waterIntakeCups: 8, sleepHours: 8.0 },
  { date: "Fri", weight: 65, bloodPressureSystolic: 118, bloodPressureDiastolic: 78, bloodSugar: 89, heartRate: 69, waterIntakeCups: 9, sleepHours: 6.5 },
  { date: "Sat", weight: 65.2, bloodPressureSystolic: 121, bloodPressureDiastolic: 82, bloodSugar: 110, heartRate: 75, waterIntakeCups: 5, sleepHours: 8.2 },
  { date: "Sun", weight: 65.1, bloodPressureSystolic: 120, bloodPressureDiastolic: 80, bloodSugar: 95, heartRate: 72, waterIntakeCups: 8, sleepHours: 7.0 }
];

export default function App() {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [bookings, setBookings] = useState<Appointment[]>(INITIAL_BOOKINGS);
  const [reminders, setReminders] = useState<MedicineReminder[]>(INITIAL_REMINDERS);
  const [metricsHistory, setMetricsHistory] = useState<HealthMetric[]>(INITIAL_METRICS);

  // Gamification states
  const [gamification, setGamification] = useState<GamificationData>(INITIAL_GAMIFICATION_DATA);
  const [newBadgeAlerts, setNewBadgeAlerts] = useState<Badge[]>([]);

  // Active view state inside simulated smartphone frame:
  // "home" | "symptoms" | "clinics" | "reports" | "reminders" | "diets" | "profile" | "sos" | "admin"
  const [activeMobileView, setActiveMobileView] = useState<string>("home");
  const [homeQuery, setHomeQuery] = useState("");
  const [deepLinkClinicQuery, setDeepLinkClinicQuery] = useState("");

  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handlers
  const handleAddBooking = (newBooking: Appointment) => {
    setBookings([newBooking, ...bookings]);
  };

  const handleAddReminder = (newReminder: MedicineReminder) => {
    setReminders([newReminder, ...reminders]);
  };

  const handleToggleGoal = (goalId: string) => {
    setGamification(prev => {
      const updatedGoals = prev.dailyGoals.map(g => {
        if (g.id === goalId) {
          return { ...g, completed: !g.completed };
        }
        return g;
      });

      const goal = prev.dailyGoals.find(g => g.id === goalId);
      if (!goal) return prev;

      const pointsDiff = goal.completed ? -goal.points : goal.points;
      const newPoints = Math.max(0, prev.points + pointsDiff);

      const tempState: GamificationData = {
        ...prev,
        points: newPoints,
        dailyGoals: updatedGoals,
        lastActiveDate: new Date().toISOString().split("T")[0]
      };

      const { updatedBadges, newlyUnlocked } = checkAndUnlockBadges(tempState);

      if (newlyUnlocked.length > 0) {
        setNewBadgeAlerts(prevAlerts => [...prevAlerts, ...newlyUnlocked]);
      }

      return {
        ...tempState,
        badges: updatedBadges
      };
    });
  };

  const handleToggleReminder = (id: string) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
    
    // Toggle corresponding medication daily goal automatically!
    setGamification(prev => {
      let updatedGoals = [...prev.dailyGoals];
      let pointsEarned = 0;

      const medsGoal = updatedGoals.find(g => g.type === "meds");
      if (medsGoal && !medsGoal.completed) {
        updatedGoals = updatedGoals.map(g => g.type === "meds" ? { ...g, completed: true } : g);
        pointsEarned += medsGoal.points;
      }

      if (pointsEarned === 0) return prev;

      const tempState: GamificationData = {
        ...prev,
        points: prev.points + pointsEarned,
        dailyGoals: updatedGoals,
        lastActiveDate: new Date().toISOString().split("T")[0]
      };

      const { updatedBadges, newlyUnlocked } = checkAndUnlockBadges(tempState);

      if (newlyUnlocked.length > 0) {
        setNewBadgeAlerts(prevAlerts => [...prevAlerts, ...newlyUnlocked]);
      }

      return {
        ...tempState,
        badges: updatedBadges
      };
    });
  };

  const handleRemoveReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  const handleAddMetric = (newMetric: HealthMetric) => {
    setMetricsHistory([...metricsHistory, newMetric]);

    // Automatically trigger gamification rewards!
    setGamification(prev => {
      let updatedGoals = [...prev.dailyGoals];
      let pointsEarned = 0;

      // 1. Vitals logging goal
      const vitalsGoal = updatedGoals.find(g => g.type === "vitals");
      if (vitalsGoal && !vitalsGoal.completed) {
        updatedGoals = updatedGoals.map(g => g.type === "vitals" ? { ...g, completed: true } : g);
        pointsEarned += vitalsGoal.points;
      }

      // 2. Hydration goal (if water cups >= 8)
      if (newMetric.waterIntakeCups >= 8) {
        const waterGoal = updatedGoals.find(g => g.type === "water");
        if (waterGoal && !waterGoal.completed) {
          updatedGoals = updatedGoals.map(g => g.type === "water" ? { ...g, completed: true } : g);
          pointsEarned += waterGoal.points;
        }
      }

      // 3. Sleep goal (if sleep >= 7)
      if (newMetric.sleepHours >= 7) {
        const sleepGoal = updatedGoals.find(g => g.type === "sleep");
        if (sleepGoal && !sleepGoal.completed) {
          updatedGoals = updatedGoals.map(g => g.type === "sleep" ? { ...g, completed: true } : g);
          pointsEarned += sleepGoal.points;
        }
      }

      if (pointsEarned === 0) return prev;

      const tempState: GamificationData = {
        ...prev,
        points: prev.points + pointsEarned,
        dailyGoals: updatedGoals,
        lastActiveDate: new Date().toISOString().split("T")[0]
      };

      const { updatedBadges, newlyUnlocked } = checkAndUnlockBadges(tempState);

      if (newlyUnlocked.length > 0) {
        setNewBadgeAlerts(prevAlerts => [...prevAlerts, ...newlyUnlocked]);
      }

      return {
        ...tempState,
        badges: updatedBadges
      };
    });
  };

  // Deep Link Shortcut Handler (Desktop -> Mobile Simulation focus)
  const triggerMobileDeepLink = (view: string, clinicQuery: string = "") => {
    setActiveMobileView(view);
    if (clinicQuery) {
      setDeepLinkClinicQuery(clinicQuery);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col md:flex-row" id="app_root">
      
      {/* RESPONSIVE DESKTOP SIDEBAR */}
      <div className="hidden md:flex md:w-64 flex-col bg-white border-r border-slate-200 h-screen sticky top-0 shrink-0 select-none" id="desktop_sidebar">
        {/* Sidebar Header branding */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-sm">
            <Heart size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight text-slate-800">
              HealthConnect AI
            </h1>
            <span className="text-[9px] font-bold text-emerald-600 tracking-wider uppercase block">
              Patient Portal
            </span>
          </div>
        </div>

        {/* Sidebar Navigation Links */}
        <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block px-3 mb-2">Navigation</span>
          
          {[
            { id: "home", label: "Home", icon: Heart },
            { id: "symptoms", label: "AI Symptom Check", icon: Stethoscope },
            { id: "wellness", label: "Wellness Hub", icon: Sparkles },
            { id: "chatbot", label: "24/7 AI Chatbot", icon: Bot },
            { id: "clinics", label: "Nearby Clinics", icon: MapPin },
            { id: "reports", label: "AI Report Scanner", icon: FileText },
            { id: "reminders", label: "Medicine Alarms", icon: Bell },
            { id: "diets", label: "Therapeutic Diet", icon: Apple },
            { id: "metrics", label: "Vitals Logger", icon: Activity },
            { id: "profile", label: "Patient Profile", icon: User },
            { id: "sos", label: "Emergency SOS", icon: PhoneCall, variant: "danger" }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeMobileView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMobileView(item.id);
                  setDeepLinkClinicQuery("");
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-150 cursor-pointer ${
                  isActive
                    ? item.variant === "danger"
                      ? "bg-red-50 text-red-600 border border-red-100"
                      : "bg-blue-50 text-blue-600 border border-blue-100"
                    : item.variant === "danger"
                      ? "text-red-500 hover:bg-red-50/50"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.id === "reminders" && reminders.some(r => r.refillCount <= 3) && (
                  <span className="w-2 h-2 bg-red-500 rounded-full ml-auto"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer - Gamification Progress summary */}
        <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy size={14} className="text-indigo-500" />
              <span className="text-[10px] font-bold text-slate-700">Patient Level {Math.floor(gamification.points / 50) + 1}</span>
            </div>
            <div className="flex items-center gap-0.5 text-orange-600 text-[10px] font-bold">
              <Flame size={12} />
              <span>{gamification.streak}d</span>
            </div>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, ((gamification.points % 50) / 50) * 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[8px] text-slate-400 font-bold font-mono">
            <span>{gamification.points % 50}/50 XP</span>
            <span>{gamification.dailyGoals.filter(g => g.completed).length}/{gamification.dailyGoals.length} Done</span>
          </div>
        </div>
      </div>

      {/* CORE PRODUCTION MOBILE/WEB VIEWPORT CONTAINER */}
      <div className="flex-1 flex flex-col min-h-screen bg-slate-50 overflow-hidden relative" id="simulator_chassis">
          
          {/* MOBILE CONTENT VIEWPORT SCREEN */}
          <div className="flex-1 bg-slate-50 overflow-hidden relative flex flex-col text-slate-800 select-none">
            
            {/* ELEGANT MOBILE TOP HEADER & NAVIGATION */}
            <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between md:hidden shrink-0 z-20" id="mobile_top_header">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-xs">
                  <Heart size={14} fill="currentColor" />
                </div>
                <div>
                  <span className="text-xs font-black text-slate-800 block leading-none">HealthConnect AI</span>
                  <span className="text-[8px] font-bold text-emerald-600 uppercase tracking-wider block mt-0.5">Clinical Companion</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <select
                  value={activeMobileView}
                  onChange={(e) => {
                    setActiveMobileView(e.target.value);
                    setDeepLinkClinicQuery("");
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-[10.5px] font-black text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer shadow-2xs"
                  id="mobile_view_selector"
                >
                  <option value="home">🏠 Home Dashboard</option>
                  <option value="symptoms">🩺 AI Symptom Check</option>
                  <option value="wellness">✨ Wellness & Yoga Hub</option>
                  <option value="chatbot">💬 24/7 AI Chatbot</option>
                  <option value="clinics">📍 Nearby Clinics</option>
                  <option value="reports">📄 AI Report Scanner</option>
                  <option value="reminders">🔔 Medicine Alarms</option>
                  <option value="diets">🍎 Therapeutic Diet</option>
                  <option value="metrics">📈 Vitals Logger</option>
                  <option value="profile">👤 Patient Profile</option>
                  <option value="sos">🚨 Emergency SOS</option>
                </select>
              </div>
            </div>

            {/* CONDITIONAL APP NAVIGATION BODY */}
            <div className="flex-1 overflow-hidden flex justify-center w-full">
              <div className="w-full max-w-5xl h-full flex flex-col bg-slate-50">
                {activeMobileView === "home" && (
                  <div className="h-full overflow-y-auto px-4 py-6 md:px-8 md:py-8 space-y-6" id="mobile_home">
                  
                  {/* Patient Welcome bar */}
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Welcome back</span>
                      <h3 className="text-base font-extrabold text-slate-800">{user.name}</h3>
                    </div>
                    <button
                      onClick={() => setActiveMobileView("profile")}
                      className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 text-blue-600 flex items-center justify-center font-bold text-sm shadow-sm"
                    >
                      {user.name ? user.name.charAt(0) : "U"}
                    </button>
                  </div>

                  {/* Gamification Dashboard Summary */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                          <Trophy size={16} />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Health Level {Math.floor(gamification.points / 50) + 1} Patient</span>
                          <span className="text-xs font-bold text-slate-800 block">Habit Points: {gamification.points} XP</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-2 py-1 rounded-lg border border-orange-100 text-[10px] font-bold">
                        <Flame size={12} className="text-orange-500 animate-pulse" />
                        <span>{gamification.streak} Day Streak</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, ((gamification.points % 50) / 50) * 100)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[8.5px] text-slate-400 font-semibold font-mono">
                        <span>{gamification.points % 50} / 50 XP to next Level</span>
                        <span>{gamification.dailyGoals.filter(g => g.completed).length} of {gamification.dailyGoals.length} quests done</span>
                      </div>
                    </div>

                    {/* Badges Quick List */}
                    <div className="flex items-center gap-1 border-t border-slate-50 pt-2.5">
                      <span className="text-[9px] text-slate-400 font-bold uppercase mr-1">Badges:</span>
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {gamification.badges.filter(b => b.unlocked).map((badge) => (
                          <div 
                            key={badge.id}
                            className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-500 text-white flex items-center justify-center text-[8px] font-bold border border-white"
                            title={badge.title}
                          >
                            {badge.title.charAt(0)}
                          </div>
                        ))}
                        {gamification.badges.filter(b => b.unlocked).length === 0 && (
                          <span className="text-[9px] text-slate-400 italic">No badges unlocked yet. Complete quests!</span>
                        )}
                      </div>
                      <button 
                        onClick={() => setActiveMobileView("profile")}
                        className="text-[9px] text-indigo-600 hover:underline font-bold ml-auto"
                      >
                        Check Quests & Badges →
                      </button>
                    </div>
                  </div>

                  {/* SOS One-Tap Access Widget */}
                  <div className="bg-gradient-to-r from-red-600 to-rose-500 text-white rounded-2xl p-4 shadow-md flex justify-between items-center">
                    <div>
                      <span className="text-[9px] uppercase font-bold tracking-widest bg-white/20 px-2 py-0.5 rounded">Emergency SOS</span>
                      <h4 className="text-sm font-extrabold mt-1">Need Clinical Help?</h4>
                      <p className="text-[9px] text-red-100 mt-0.5 leading-tight">One-tap paramedic coordinates transmission</p>
                    </div>
                    <button
                      onClick={() => setActiveMobileView("sos")}
                      className="bg-white text-red-600 font-extrabold text-xs px-3.5 py-2 rounded-full hover:bg-slate-50 shadow transition cursor-pointer"
                    >
                      Trigger SOS
                    </button>
                  </div>

                  {/* Quick Symptoms Search Bar */}
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search symptom, e.g., High chest pain..."
                      className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-9 pr-4 text-xs text-slate-800 focus:outline-none focus:border-blue-500 shadow-sm"
                      value={homeQuery}
                      onChange={(e) => setHomeQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          triggerMobileDeepLink("clinics", homeQuery);
                          setHomeQuery("");
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        triggerMobileDeepLink("clinics", homeQuery);
                        setHomeQuery("");
                      }}
                      className="absolute right-2.5 top-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-1.5 transition text-[10px] font-bold"
                    >
                      Go
                    </button>
                  </div>

                  {/* Dynamic Interactive Features Grid */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">AI Companion Portals</span>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <button
                        onClick={() => setActiveMobileView("wellness")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                          <Sparkles size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Wellness Hub</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Yoga, meditation & water</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("chatbot")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                          <Bot size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">24/7 AI Chatbot</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Clinical lifestyle guidance</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("symptoms")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Stethoscope size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Symptom Checker</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Diagnose pain & skin rashes</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("clinics")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <MapPin size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Nearby Clinics</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Locate certified doctors</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("reports")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                          <FileText size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">AI Report Scanner</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Blood test values explaining</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("reminders")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center relative">
                          <Bell size={16} />
                          {reminders.some(r => r.refillCount <= 3) && (
                            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full"></span>
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Medicine Alarms</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Prescriptions alarms</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("diets")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                          <Sparkles size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Therapeutic Diet</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Special diabetic meal schedules</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveMobileView("metrics")}
                        className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-blue-400 transition cursor-pointer space-y-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center">
                          <Activity size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Vitals Logger</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">BP, Sugar & BMI charting</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Profile Settings Quick access Card */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center">
                        <User size={16} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">Patient Clinical Profile</span>
                        <span className="text-[9.5px] text-slate-400 block font-mono">Blood: {user.bloodGroup} • {user.phone}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveMobileView("profile")}
                      className="p-1.5 hover:bg-slate-50 rounded-full text-slate-400"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {activeMobileView === "symptoms" && <SymptomChecker />}

              {activeMobileView === "wellness" && (
                <WellnessHub
                  metricsHistory={metricsHistory}
                  onAddMetric={handleAddMetric}
                  gamification={gamification}
                  onUpdateGamification={(updatedData) => {
                    const { updatedBadges, newlyUnlocked } = checkAndUnlockBadges(updatedData);
                    if (newlyUnlocked.length > 0) {
                      setNewBadgeAlerts(prevAlerts => [...prevAlerts, ...newlyUnlocked]);
                    }
                    setGamification({
                      ...updatedData,
                      badges: updatedBadges
                    });
                  }}
                  onUnlockBadges={(newlyUnlocked) => {
                    if (newlyUnlocked && newlyUnlocked.length > 0) {
                      setNewBadgeAlerts(prev => [...prev, ...newlyUnlocked]);
                    }
                  }}
                />
              )}

              {activeMobileView === "chatbot" && <AIChatbot />}

              {activeMobileView === "clinics" && (
                <HospitalFinder
                  onAddBooking={handleAddBooking}
                  initialQuery={deepLinkClinicQuery}
                />
              )}

              {activeMobileView === "reports" && <ReportScanner />}

              {activeMobileView === "reminders" && (
                <Reminders
                  reminders={reminders}
                  onAddReminder={handleAddReminder}
                  onToggleReminder={handleToggleReminder}
                  onRemoveReminder={handleRemoveReminder}
                />
              )}

              {activeMobileView === "diets" && <DietPlanner />}

              {activeMobileView === "metrics" && (
                <HealthDashboard
                  metricsHistory={metricsHistory}
                  onAddMetric={handleAddMetric}
                  gamification={gamification}
                  onToggleGoal={handleToggleGoal}
                />
              )}

              {activeMobileView === "profile" && (
                <ProfileAuth
                  user={user}
                  onChangeUser={(updatedUser) => setUser(updatedUser)}
                  gamification={gamification}
                  onToggleGoal={handleToggleGoal}
                />
              )}

              {activeMobileView === "sos" && <SOSModule user={user} />}

              {activeMobileView === "admin" && <AdminPanel />}
              </div>
            </div>

            {/* Smartphone Physical Bottom Navigation Bar */}
            <div className="h-16 bg-white border-t border-slate-200 px-3 flex items-center justify-between text-slate-400 z-30 select-none shrink-0 md:hidden">
              <button
                onClick={() => {
                  setActiveMobileView("home");
                  setDeepLinkClinicQuery("");
                }}
                className={`flex flex-col items-center justify-center flex-1 cursor-pointer transition ${
                  activeMobileView === "home" ? "text-blue-600" : "hover:text-slate-600"
                }`}
              >
                <Heart size={18} fill={activeMobileView === "home" ? "currentColor" : "none"} />
                <span className="text-[9px] font-bold mt-0.5">Home</span>
              </button>

              <button
                onClick={() => setActiveMobileView("symptoms")}
                className={`flex flex-col items-center justify-center flex-1 cursor-pointer transition ${
                  activeMobileView === "symptoms" ? "text-blue-600" : "hover:text-slate-600"
                }`}
              >
                <Stethoscope size={18} />
                <span className="text-[9px] font-bold mt-0.5">AI Check</span>
              </button>

              <button
                onClick={() => {
                  setActiveMobileView("clinics");
                  setDeepLinkClinicQuery("");
                }}
                className={`flex flex-col items-center justify-center flex-1 cursor-pointer transition ${
                  activeMobileView === "clinics" ? "text-blue-600" : "hover:text-slate-600"
                }`}
              >
                <MapPin size={18} />
                <span className="text-[9px] font-bold mt-0.5">Clinics</span>
              </button>

              <button
                onClick={() => setActiveMobileView("reports")}
                className={`flex flex-col items-center justify-center flex-1 cursor-pointer transition ${
                  activeMobileView === "reports" ? "text-blue-600" : "hover:text-slate-600"
                }`}
              >
                <FileText size={18} />
                <span className="text-[9px] font-bold mt-0.5">Scans</span>
              </button>

              <button
                onClick={() => setActiveMobileView("metrics")}
                className={`flex flex-col items-center justify-center flex-1 cursor-pointer transition ${
                  activeMobileView === "metrics" ? "text-blue-600" : "hover:text-slate-600"
                }`}
              >
                <Activity size={18} />
                <span className="text-[9px] font-bold mt-0.5">Vitals</span>
              </button>

              <button
                onClick={() => setActiveMobileView("profile")}
                className={`flex flex-col items-center justify-center flex-1 cursor-pointer transition ${
                  activeMobileView === "profile" ? "text-blue-600" : "hover:text-slate-600"
                }`}
              >
                <User size={18} />
                <span className="text-[9px] font-bold mt-0.5">Profile</span>
              </button>
            </div>

            {/* BADGE UNLOCK CELEBRATION MODAL OVERLAY */}
            {newBadgeAlerts.length > 0 && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-5 animate-fadeIn">
                <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 text-center space-y-4 max-w-[280px] shadow-2xl relative overflow-hidden">
                  <div className="absolute -top-10 -left-10 w-24 h-24 bg-blue-500/15 rounded-full blur-xl"></div>
                  <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-indigo-500/15 rounded-full blur-xl"></div>
                  
                  <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-tr from-yellow-400 via-amber-500 to-orange-500 p-[2px] shadow-lg flex items-center justify-center">
                    <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center">
                      <Trophy className="text-yellow-400 animate-pulse" size={24} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest font-mono">Achievement Unlocked!</span>
                    <h3 className="text-sm font-extrabold text-white">{newBadgeAlerts[0].title}</h3>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{newBadgeAlerts[0].description}</p>
                  </div>

                  <div className="bg-slate-950/80 rounded-xl p-2 border border-slate-800/80">
                    <span className="text-[8px] text-slate-500 font-bold uppercase block">Quest Reward</span>
                    <span className="text-[11px] font-bold text-emerald-400 mt-0.5 block font-mono">Level Bonus XP Activated!</span>
                  </div>

                  <button
                    onClick={() => {
                      setNewBadgeAlerts(prev => prev.slice(1));
                    }}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white font-bold text-[11px] py-2.5 rounded-xl transition shadow-md shadow-blue-900/30 cursor-pointer"
                  >
                    Awesome, thanks!
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
