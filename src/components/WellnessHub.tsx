import React, { useState, useEffect } from "react";
import {
  Flame,
  Droplet,
  Moon,
  TrendingUp,
  Dumbbell,
  Play,
  Heart,
  Calendar,
  CheckCircle,
  Plus,
  Compass,
  Zap,
  Trash2,
  Apple,
  Volume2,
  AlertCircle,
  Clock,
  Sparkles,
  Trophy
} from "lucide-react";
import { HealthMetric, GamificationData, DailyGoal } from "../types";

interface WellnessHubProps {
  metricsHistory: HealthMetric[];
  onAddMetric: (metric: HealthMetric) => void;
  gamification: GamificationData;
  onUpdateGamification: (data: GamificationData) => void;
  onUnlockBadges: (newlyUnlocked: any[]) => void;
}

export default function WellnessHub({
  metricsHistory,
  onAddMetric,
  gamification,
  onUpdateGamification,
  onUnlockBadges
}: WellnessHubProps) {
  const [activeTab, setActiveTab] = useState<"hydration" | "fitness" | "mindful" | "nutrition">("hydration");

  // --- Step & Activity Tracker states ---
  const [steps, setSteps] = useState(6200);
  const [stepGoal, setStepGoal] = useState(10000);
  const [exerciseMinutes, setExerciseMinutes] = useState(25);
  const caloriesBurned = Math.round(steps * 0.04 + exerciseMinutes * 6.5);

  // --- Hydration states ---
  const [waterMl, setWaterMl] = useState(1500);
  const [waterGoalMl, setWaterGoalMl] = useState(2500);
  const [scheduledAlarms, setScheduledAlarms] = useState<string[]>(["09:00 AM", "01:00 PM", "05:00 PM"]);
  const [newAlarmTime, setNewAlarmTime] = useState("");
  const [showWaterAlert, setShowWaterAlert] = useState(false);

  // --- Sleep states ---
  const [sleepHrs, setSleepHrs] = useState(7.5);
  const [sleepQuality, setSleepQuality] = useState<"Poor" | "Fair" | "Good" | "Excellent">("Good");

  // --- Meditation Breathing state ---
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Rest">("Rest");
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [isMeditating, setIsMeditating] = useState(false);
  const [selectedZenSound, setSelectedZenSound] = useState<string | null>(null);
  const [meditationMinutes, setMeditationMinutes] = useState(5);
  const [meditationProgress, setMeditationProgress] = useState(0);

  // --- Yoga states ---
  const [activeYogaVideo, setActiveYogaVideo] = useState<any | null>(null);
  const [videoTimer, setVideoTimer] = useState<number>(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // --- Habit lists ---
  const [habits, setHabits] = useState([
    { id: "hab_1", title: "Morning Deep Breathing", completed: false, streak: 3 },
    { id: "hab_2", title: "Eat potassium rich snack", completed: true, streak: 5 },
    { id: "hab_3", title: "Screen-free 30m before bed", completed: false, streak: 12 },
    { id: "hab_4", title: "Gentle Hamstring Stretch", completed: false, streak: 0 }
  ]);
  const [newHabitName, setNewHabitName] = useState("");

  // --- Daily Challenges ---
  const [challenges, setChallenges] = useState([
    { id: "ch_1", title: "Hydration Quest (100% target)", xpReward: 15, claimed: false, done: false },
    { id: "ch_2", title: "Postural Warrior (Incorporate posture training)", xpReward: 20, claimed: false, done: false },
    { id: "ch_3", title: "Mindfulness Master (Complete 2 min breathing)", xpReward: 15, claimed: false, done: false },
    { id: "ch_4", title: "Fasting Tracker (12 Hour over-night reset)", xpReward: 15, claimed: false, done: true }
  ]);

  // Update Hydration Done status
  useEffect(() => {
    setChallenges(prev =>
      prev.map(ch => {
        if (ch.id === "ch_1") {
          return { ...ch, done: waterMl >= waterGoalMl };
        }
        return ch;
      })
    );
  }, [waterMl, waterGoalMl]);

  // Meditation Breathing cycle timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isMeditating) {
      interval = setInterval(() => {
        setBreathSeconds(prev => {
          if (prev <= 1) {
            // cycle through phases
            setBreathPhase(current => {
              switch (current) {
                case "Rest": return "Inhale";
                case "Inhale": return "Hold";
                case "Hold": return "Exhale";
                case "Exhale": return "Inhale";
                default: return "Inhale";
              }
            });
            return 4; // 4 second phases
          }
          return prev - 1;
        });

        // Advance overall progress bar safely
        setMeditationProgress(prev => {
          const increment = 100 / (meditationMinutes * 60);
          return Math.min(100, prev + increment);
        });
      }, 1000);
    } else {
      setBreathPhase("Rest");
      setBreathSeconds(4);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isMeditating, meditationMinutes]);

  // Handle completion of meditation safely
  useEffect(() => {
    if (meditationProgress >= 100 && isMeditating) {
      setIsMeditating(false);
      setBreathPhase("Rest");
      claimChallenge("ch_3");
    }
  }, [meditationProgress, isMeditating]);

  // Yoga play timer simulation
  useEffect(() => {
    let t: NodeJS.Timeout | null = null;
    if (isVideoPlaying && activeYogaVideo) {
      t = setInterval(() => {
        setVideoTimer(prev => prev + 1);
      }, 1000);
    }
    return () => { if (t) clearInterval(t); };
  }, [isVideoPlaying, activeYogaVideo]);

  // Handle completion of Yoga video safely
  useEffect(() => {
    if (activeYogaVideo && videoTimer >= activeYogaVideo.durationSec && isVideoPlaying) {
      setIsVideoPlaying(false);
      setVideoTimer(0);
      awardXP(15);
      alert(`🎉 Amazing! You completed the therapeutic yoga: "${activeYogaVideo.title}". +15 XP Patient Level points awarded!`);
    }
  }, [videoTimer, activeYogaVideo, isVideoPlaying]);

  // Help functions
  const awardXP = (xp: number) => {
    const updatedGamification = {
      ...gamification,
      points: gamification.points + xp
    };
    onUpdateGamification(updatedGamification);
  };

  const claimChallenge = (chId: string) => {
    const ch = challenges.find(c => c.id === chId);
    if (!ch || ch.claimed) return;

    setChallenges(prev =>
      prev.map(c => c.id === chId ? { ...c, claimed: true } : c)
    );
    awardXP(ch.xpReward);
  };

  const handleToggleHabit = (id: string) => {
    const targetHabit = habits.find(h => h.id === id);
    if (!targetHabit) return;

    const nextCompleted = !targetHabit.completed;

    setHabits(prev =>
      prev.map(h => {
        if (h.id === id) {
          return {
            ...h,
            completed: nextCompleted,
            streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1)
          };
        }
        return h;
      })
    );

    if (nextCompleted) {
      awardXP(5);
    }
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    const newHabit = {
      id: `hab_${Date.now()}`,
      title: newHabitName,
      completed: false,
      streak: 0
    };
    setHabits([...habits, newHabit]);
    setNewHabitName("");
  };

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlarmTime) return;
    
    // Format to HH:MM AM/PM
    const [hours24, minutes] = newAlarmTime.split(":");
    let hours = parseInt(hours24);
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // hour '0' should be '12'
    const formatted = `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;

    if (!scheduledAlarms.includes(formatted)) {
      setScheduledAlarms([...scheduledAlarms, formatted].sort());
      setShowWaterAlert(true);
      setTimeout(() => setShowWaterAlert(false), 3000);
    }
    setNewAlarmTime("");
  };

  const handleRemoveAlarm = (alarm: string) => {
    setScheduledAlarms(scheduledAlarms.filter(a => a !== alarm));
  };

  const handleLogVitalsHub = () => {
    // Log the current state into clinical history
    const todayStr = new Date().toLocaleDateString("en-US", { weekday: "short" });
    const newM: HealthMetric = {
      date: todayStr,
      weight: metricsHistory[metricsHistory.length - 1]?.weight || 65,
      bloodPressureSystolic: metricsHistory[metricsHistory.length - 1]?.bloodPressureSystolic || 120,
      bloodPressureDiastolic: metricsHistory[metricsHistory.length - 1]?.bloodPressureDiastolic || 80,
      bloodSugar: metricsHistory[metricsHistory.length - 1]?.bloodSugar || 95,
      heartRate: metricsHistory[metricsHistory.length - 1]?.heartRate || 72,
      waterIntakeCups: Math.round(waterMl / 250),
      sleepHours: sleepHrs
    };
    onAddMetric(newM);
    alert(`📈 Wellness indicators logged to Biometric Hub! (Water: ${Math.round(waterMl / 250)} cups, Sleep: ${sleepHrs} hrs)`);
  };

  const formatVideoTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const yogaVideos = [
    {
      id: "y_1",
      title: "Mountain & Tree Posture training",
      category: "Rehabilitation / Posture",
      durationSec: 120,
      durationLabel: "2 Minutes",
      difficulty: "Beginner Friendly",
      description: "Strengthens calf muscles, straightens standard spinal alignment, and promotes active balancing reflexes.",
      thumbnailColor: "from-emerald-400 to-teal-600"
    },
    {
      id: "y_2",
      title: "Cobra stretch for mild back-pain",
      category: "Lumbar flex",
      durationSec: 180,
      durationLabel: "3 Minutes",
      difficulty: "Intermediate",
      description: "Tones the spine, relieves sciatic discomfort, and expands lung cavities to improve deep ventilation index.",
      thumbnailColor: "from-blue-400 to-indigo-600"
    },
    {
      id: "y_3",
      title: "Warrior II core alignment",
      category: "Cardio-stabilizer",
      durationSec: 240,
      durationLabel: "4 Minutes",
      difficulty: "Intermediate",
      description: "Promotes isometric lower body endurance and elevates circulation index without straining cardiac valves.",
      thumbnailColor: "from-orange-400 to-red-500"
    }
  ];

  const healthyRecipes = [
    {
      time: "Breakfast",
      title: "Greek Yogurt Berry Parfait",
      desc: "Fat-free Greek yogurt layered with raw blueberries, chia seeds, and a dash of almond milk glaze.",
      benefit: "High calcium, probiotics, and potassium to counter BP medications."
    },
    {
      time: "Lunch",
      title: "Lemon Herb Baked Salmon",
      desc: "Foil-baked salmon fillet paired with steamed asparagus and steamed black wild rice.",
      benefit: "Omega-3 rich acids to reduce systemic swelling and protect arterial walls."
    },
    {
      time: "Snack",
      title: "Celery sticks with sunflower butter",
      desc: "Raw celery stalks spread with 1 tbsp unsalted organic seed butter.",
      benefit: "Extremely low-sodium, fibrous snack to stabilize glycemic levels."
    },
    {
      time: "Dinner",
      title: "Lentil Vegetable Clinical Bowl",
      desc: "Brown lentils cooked with chopped carrots, tomatoes, kale, and fresh rosemary seasoning.",
      benefit: "Complex dietary fibers to prevent rapid blood sugar spikes."
    }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-4 py-5" id="wellness_hub_root">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base font-black text-slate-800 flex items-center gap-2">
            <Compass className="text-emerald-500 animate-spin-slow" size={20} />
            Wellness & Lifestyle Hub
          </h2>
          <p className="text-[10px] text-slate-400 font-mono font-bold">Therapeutic routines, habits & hydration tracking</p>
        </div>
        {/* Quick Vitals Log Button */}
        <button
          onClick={handleLogVitalsHub}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition self-start cursor-pointer shadow-xs"
        >
          <CheckCircle size={14} /> Log Vitals back to Hub
        </button>
      </div>

      {/* CORE ACTIVITY PROGRESS BENTO GRIDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        {/* Steps and Activity log Widget */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Daily Steps Log</span>
              <span className="text-2xl font-black text-slate-800">{steps.toLocaleString()}</span>
              <span className="text-[9px] text-slate-400 block font-bold font-mono">Goal: {stepGoal.toLocaleString()} steps</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
              👟
            </div>
          </div>
          {/* Progress bar */}
          <div className="space-y-1.5 mt-4">
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (steps / stepGoal) * 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-bold font-mono">
              <span>{Math.round((steps / stepGoal) * 100)}% Achieved</span>
              <div className="flex gap-1">
                <button
                  onClick={() => { setSteps(prev => prev + 1000); awardXP(5); }}
                  className="text-orange-600 hover:underline cursor-pointer"
                >
                  +1k Steps
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Calories and Workout Widget */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Est. Calories Burned</span>
              <span className="text-2xl font-black text-slate-800">{caloriesBurned} kcal</span>
              <span className="text-[9px] text-slate-400 block font-bold font-mono">{exerciseMinutes} mins active exercise</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
              <Flame size={18} className="text-red-500 animate-pulse" />
            </div>
          </div>
          {/* Incrementers */}
          <div className="flex justify-between items-center mt-4 pt-1 border-t border-slate-50">
            <span className="text-[9px] text-slate-400 font-bold uppercase">Add active exercise:</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => { setExerciseMinutes(prev => prev + 10); awardXP(10); }}
                className="bg-red-50 hover:bg-red-100/70 text-red-600 text-[10px] font-bold px-2 py-1 rounded-lg transition cursor-pointer"
              >
                +10 min Cardio
              </button>
            </div>
          </div>
        </div>

        {/* Sleep Tracker and Quality Widget */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Sleep Quality Index</span>
              <span className="text-2xl font-black text-slate-800">{sleepHrs} hrs</span>
              <span className="text-[9px] text-indigo-600 font-black tracking-wide uppercase font-mono block mt-0.5">Rating: {sleepQuality}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Moon size={18} />
            </div>
          </div>
          {/* Sleep configuration sliders */}
          <div className="space-y-1.5 mt-3 text-[9px] font-bold text-slate-500">
            <div className="flex justify-between items-center">
              <span>Modify Sleep duration:</span>
              <span className="text-slate-800 font-mono">{sleepHrs}h</span>
            </div>
            <input
              type="range"
              min="4"
              max="12"
              step="0.5"
              value={sleepHrs}
              onChange={(e) => setSleepHrs(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <div className="flex justify-between items-center pt-1">
              <span>Quality rating:</span>
              <div className="flex gap-1">
                {(["Fair", "Good", "Excellent"] as const).map((q) => (
                  <button
                    key={q}
                    onClick={() => setSleepQuality(q)}
                    className={`px-1.5 py-0.5 rounded text-[8px] border transition cursor-pointer ${
                      sleepQuality === q ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RESPONSIVE WELLNESS MODULE SELECTIONS */}
      <div className="bg-white border border-slate-100 rounded-2xl p-2 grid grid-cols-2 lg:grid-cols-4 gap-2 select-none mb-5 shadow-xs">
        {[
          { id: "hydration", label: "💧 Hydration & Alarms", icon: Droplet },
          { id: "fitness", label: "🧘‍♀️ Yoga & Workouts", icon: Dumbbell },
          { id: "mindful", label: "🌬️ Breathing Zen", icon: Compass },
          { id: "nutrition", label: "🥗 Therapeutic Diet", icon: Apple }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab_select_${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-bold text-xs transition duration-150 cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100"
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT 1: HYDRATION & WATER ALARMS */}
      {activeTab === "hydration" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fadeIn" id="hydration_tab_container">
          {/* Interactive water tracker panel */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-5">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <Droplet size={14} className="text-blue-500 animate-bounce" /> Dynamic Water Level
            </h3>

            {/* Animation circle indicator */}
            <div className="flex flex-col items-center py-4 relative">
              <div className="w-36 h-36 rounded-full border-4 border-blue-50 flex flex-col items-center justify-center shadow-inner relative overflow-hidden bg-slate-50">
                {/* Water wave fill simulation */}
                <div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-500 to-blue-300 opacity-20 transition-all duration-500"
                  style={{ height: `${Math.min(100, (waterMl / waterGoalMl) * 100)}%` }}
                ></div>
                <div className="z-10 text-center">
                  <span className="text-3xl font-black text-slate-800">{waterMl}</span>
                  <span className="text-[10px] text-slate-400 block font-mono font-bold">/ {waterGoalMl} ml</span>
                </div>
              </div>
              <span className="text-[9.5px] text-slate-400 font-bold block mt-3 text-center">
                Clinical Daily Target: {(waterGoalMl / 1000).toFixed(1)} Liters ({Math.ceil(waterGoalMl / 250)} Cups)
              </span>
            </div>

            {/* Incrementor Quick Adds */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => { setWaterMl(prev => prev + 250); awardXP(5); }}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl p-3 text-center transition cursor-pointer flex flex-col items-center gap-1"
              >
                <span className="text-xs font-black">+250ml</span>
                <span className="text-[8px] font-mono font-bold uppercase">1 Standard Cup</span>
              </button>
              <button
                onClick={() => { setWaterMl(prev => prev + 500); awardXP(10); }}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-3 text-center transition cursor-pointer flex flex-col items-center gap-1 shadow-xs"
              >
                <span className="text-xs font-black">+500ml</span>
                <span className="text-[8px] font-mono font-bold uppercase">1 Glass Bottle</span>
              </button>
              <button
                onClick={() => setWaterMl(0)}
                className="bg-slate-50 hover:bg-red-50 hover:text-red-600 border border-slate-100 rounded-xl p-3 text-center transition text-slate-400 cursor-pointer flex flex-col items-center justify-center gap-1"
                title="Reset Intake"
              >
                <Trash2 size={14} />
                <span className="text-[8px] font-mono font-bold uppercase">Reset</span>
              </button>
            </div>
          </div>

          {/* Water reminding scheduler Alarms */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Clock size={14} className="text-indigo-500" /> Drink-Water Alarms & Reminders
              </h3>
              <p className="text-[9.5px] text-slate-400 leading-relaxed">
                Receive proactive, scheduled reminders inside the portal to keep your arterial system perfectly hydrated throughout the day.
              </p>

              {showWaterAlert && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl p-2.5 text-[10px] font-bold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle size={14} /> Water reminder alarm scheduled successfully!
                </div>
              )}

              {/* Alarm Schedule List */}
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {scheduledAlarms.map((alarm, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Clock size={13} className="text-slate-400" />
                      <span className="text-xs font-black text-slate-700">{alarm}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveAlarm(alarm)}
                      className="text-[9px] font-bold text-red-500 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
                {scheduledAlarms.length === 0 && (
                  <div className="text-center py-4 text-[10px] text-slate-400 font-mono font-bold">
                    No alarms scheduled. Set a timer below!
                  </div>
                )}
              </div>
            </div>

            {/* Set reminder trigger */}
            <form onSubmit={handleAddAlarm} className="flex items-center gap-2 border-t border-slate-50 pt-3">
              <input
                type="time"
                required
                value={newAlarmTime}
                onChange={(e) => setNewAlarmTime(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3.5 py-2.5 rounded-lg transition shrink-0 cursor-pointer"
              >
                Schedule Reminder
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: FITNESS & YOGA */}
      {activeTab === "fitness" && (
        <div className="space-y-6 animate-fadeIn" id="fitness_tab_container">
          {/* Workout planner schedule */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <Dumbbell size={14} className="text-red-500 animate-spin-slow" /> Clinical Workout Planner
            </h3>
            <p className="text-[9.5px] text-slate-400 leading-normal">
              A clinical cardiovascular and muscular training regimen designed specifically to strengthen arterial walls without inducing excess high cardiac tension.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { day: "Mon", focus: "Cardio-Lung reset", time: "15 mins", desc: "Light brisk walking", done: true },
                { day: "Wed", focus: "Posture adjustment", time: "20 mins", desc: "Spinal elongation stretching", done: false },
                { day: "Fri", focus: "Joint flex & toning", time: "15 mins", desc: "Lower limb core squats", done: false },
                { day: "Sun", focus: "Zen recovery focus", time: "30 mins", desc: "Meditation breathing", done: false }
              ].map((sch, idx) => (
                <div key={idx} className={`border rounded-xl p-3.5 flex flex-col justify-between space-y-3 ${sch.done ? "bg-emerald-50/50 border-emerald-100 text-emerald-800" : "bg-white border-slate-100 text-slate-700"}`}>
                  <div className="flex justify-between items-center border-b border-dashed border-slate-200/60 pb-1">
                    <span className="text-[10px] font-black">{sch.day} Focus</span>
                    {sch.done ? (
                      <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono uppercase font-black">Logged</span>
                    ) : (
                      <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono uppercase font-black">Active</span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-black block">{sch.focus}</span>
                    <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{sch.time} • {sch.desc}</span>
                  </div>
                  {!sch.done && (
                    <button
                      onClick={() => {
                        setExerciseMinutes(prev => prev + 15);
                        awardXP(15);
                        alert(`🔥 High five! Logged today's "${sch.focus}" workout. +15 XP Patient points!`);
                      }}
                      className="bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[9px] py-1 rounded transition w-full text-center cursor-pointer"
                    >
                      Start Routine
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Yoga videos library section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              🎬 Interactive Postural Yoga Tutorials
            </h3>

            {activeYogaVideo && (
              <div className="bg-slate-950 rounded-2xl p-5 text-white relative overflow-hidden animate-fadeIn space-y-4 border border-slate-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[8px] bg-emerald-500 text-slate-950 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                      Currently Playing
                    </span>
                    <h4 className="text-sm font-black mt-1.5">{activeYogaVideo.title}</h4>
                    <p className="text-[9.5px] text-slate-400 font-mono mt-0.5">{activeYogaVideo.category} • {activeYogaVideo.difficulty}</p>
                  </div>
                  <button
                    onClick={() => { setIsVideoPlaying(false); setActiveYogaVideo(null); }}
                    className="text-[10px] font-bold text-red-400 hover:underline cursor-pointer"
                  >
                    Close Player
                  </button>
                </div>

                {/* Animated Simulated Player Screen */}
                <div className="h-44 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className={`w-28 h-28 rounded-full border-4 border-dashed border-emerald-500/30 flex items-center justify-center ${isVideoPlaying ? "animate-spin-slow" : ""}`}>
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex flex-col items-center justify-center text-center p-2 z-10">
                      <span className="text-[9px] text-emerald-400 font-mono font-bold">{isVideoPlaying ? "HOLD POSE" : "PAUSED"}</span>
                      <span className="text-base font-black font-mono text-white mt-0.5">{formatVideoTime(videoTimer)}</span>
                      <span className="text-[8px] text-slate-400 font-mono">/ {activeYogaVideo.durationLabel}</span>
                    </div>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-4 px-6 text-center max-w-md">
                    💡 <b>Clinical Instruction:</b> {activeYogaVideo.description}
                  </p>
                </div>

                {/* Play Controls */}
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2 rounded-xl transition cursor-pointer text-center"
                  >
                    {isVideoPlaying ? "Pause Video Coach" : "Resume Yoga Pose"}
                  </button>
                  <button
                    onClick={() => setVideoTimer(0)}
                    className="border border-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    Restart
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {yogaVideos.map((video) => (
                <div key={video.id} className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden flex flex-col justify-between">
                  {/* Thumbnail */}
                  <div className={`h-28 bg-gradient-to-tr ${video.thumbnailColor} p-4 flex flex-col justify-between text-white relative`}>
                    <span className="text-[8px] bg-black/30 font-bold uppercase tracking-widest px-2 py-0.5 rounded self-start">
                      {video.durationLabel}
                    </span>
                    <button
                      onClick={() => {
                        setActiveYogaVideo(video);
                        setVideoTimer(0);
                        setIsVideoPlaying(true);
                      }}
                      className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center absolute bottom-4 right-4 hover:scale-110 transition cursor-pointer"
                    >
                      <Play size={16} fill="currentColor" />
                    </button>
                    <div>
                      <span className="text-[9px] font-bold block uppercase opacity-85">{video.category}</span>
                      <span className="text-xs font-black block leading-tight mt-0.5">{video.title}</span>
                    </div>
                  </div>
                  {/* Description */}
                  <div className="p-4 space-y-3.5">
                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                      {video.description}
                    </p>
                    <div className="flex justify-between items-center border-t border-slate-50 pt-2 text-[9px] text-slate-400 font-bold uppercase">
                      <span>{video.difficulty}</span>
                      <span className="text-indigo-600">+15 XP points</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: MINDFULNESS & BREATHING */}
      {activeTab === "mindful" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fadeIn" id="mindfulness_tab_container">
          {/* Interactive Meditation & Breathing sync */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-5 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                🧘‍♀️ Interactive Breathing Synchronizer
              </h3>
              <p className="text-[9.5px] text-slate-400 leading-normal mt-1">
                Synchronize your breath to Dr. Wellness's clinical 4-4-4 cycle (Inhale, Hold, Exhale) to lower systemic heart rates.
              </p>
            </div>

            {/* Breathing circles */}
            <div className="flex flex-col items-center justify-center py-6">
              <div
                className={`w-40 h-40 rounded-full bg-indigo-50 border border-indigo-100 flex flex-col items-center justify-center relative transition-all duration-1000 ${
                  breathPhase === "Inhale" ? "scale-115 bg-indigo-100 border-indigo-300" :
                  breathPhase === "Hold" ? "scale-115 bg-purple-100 border-purple-300" :
                  breathPhase === "Exhale" ? "scale-95 bg-blue-50 border-blue-200" : "scale-100"
                }`}
              >
                <div className="text-center z-10 space-y-1">
                  <span className="text-2xl font-black text-indigo-950 uppercase tracking-widest block font-mono">
                    {breathPhase}
                  </span>
                  {isMeditating ? (
                    <span className="text-xl font-black text-slate-700 font-mono">{breathSeconds}s</span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Zen Mode</span>
                  )}
                </div>
                {/* Visual expansion pulse ring */}
                {isMeditating && (
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-600/30 animate-ping opacity-60"></div>
                )}
              </div>

              {/* Progress bar */}
              {isMeditating && (
                <div className="w-full max-w-xs mt-6 space-y-1">
                  <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full transition-all duration-300" style={{ width: `${meditationProgress}%` }}></div>
                  </div>
                  <span className="text-[8px] text-slate-400 font-bold block text-center uppercase font-mono">Session progression</span>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                <span>Select Session duration:</span>
                <div className="flex gap-2">
                  {[2, 5, 10].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMeditationMinutes(m)}
                      className={`px-2 py-0.5 rounded border transition cursor-pointer ${
                        meditationMinutes === m ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200 hover:bg-slate-50 text-slate-500"
                      }`}
                    >
                      {m} Min
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setIsMeditating(!isMeditating);
                  setMeditationProgress(0);
                  if (!isMeditating) {
                    setBreathPhase("Inhale");
                    setBreathSeconds(4);
                  }
                }}
                className={`w-full font-bold text-xs py-2.5 rounded-xl transition cursor-pointer text-center ${
                  isMeditating ? "bg-red-50 hover:bg-red-100 text-red-600 border border-red-100" : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                }`}
              >
                {isMeditating ? "End Mindfulness Loop" : "Begin Breathing Cycle"}
              </button>
            </div>
          </div>

          {/* Soundscapes & Zen Ambience */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                🔊 Sleep & Zen Soundscapes
              </h3>
              <p className="text-[9.5px] text-slate-400 leading-normal">
                Listen to soothing neuro-relaxation audio streams to reduce clinical anxiety and aid restful sleep onset index.
              </p>

              {/* Grid of Soundscapes */}
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { name: "Forest Rain", emoji: "🌲🌧️", note: "Deep theta waves" },
                  { name: "Ocean Surf", emoji: "🌊🐚", note: "Alpha calming" },
                  { name: "Zen Bamboo Flute", emoji: "🎋🎶", note: "Anxiety offset" },
                  { name: "White Noise", emoji: "💤📻", note: "Sleep induction" }
                ].map((snd) => {
                  const isPlaying = selectedZenSound === snd.name;
                  return (
                    <button
                      key={snd.name}
                      onClick={() => setSelectedZenSound(isPlaying ? null : snd.name)}
                      className={`text-left p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isPlaying ? "bg-indigo-50 border-indigo-300 text-indigo-950" : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-black block">{snd.name}</span>
                        <span className="text-[8px] text-slate-400 font-mono block mt-0.5">{snd.note}</span>
                      </div>
                      <span className="text-lg">{snd.emoji}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedZenSound && (
              <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl flex items-center gap-2 text-[9.5px] font-bold text-indigo-700">
                <Volume2 size={14} className="animate-bounce" /> Currently streaming: {selectedZenSound} (Zen Audio player is active)
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: MEAL PLANNER */}
      {activeTab === "nutrition" && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-5 animate-fadeIn" id="meal_tab_container">
          <div className="flex justify-between items-start border-b border-slate-50 pb-3">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                🥗 Customized Therapeutic Menu
              </h3>
              <p className="text-[9.5px] text-slate-400 leading-normal mt-0.5">
                Daily nourishment schedules clinically optimized to regulate arterial blood pressure and lower blood glucose.
              </p>
            </div>
            <span className="bg-orange-50 border border-orange-100 text-orange-700 font-bold text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider">
              Clinical Low-Sodium Menu
            </span>
          </div>

          {/* Recipe List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {healthyRecipes.map((meal, idx) => (
              <div key={idx} className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-base shrink-0">
                  {meal.time === "Breakfast" ? "🥞" : meal.time === "Lunch" ? "🍱" : meal.time === "Snack" ? "🍎" : "🍲"}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-black uppercase text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                      {meal.time}
                    </span>
                    <span className="text-xs font-black text-slate-800 truncate">{meal.title}</span>
                  </div>
                  <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                    {meal.desc}
                  </p>
                  <p className="text-[9px] text-emerald-600 font-bold font-mono">
                    💡 Benefit: {meal.benefit}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* AI Recipe customization note */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 flex items-start gap-2.5">
            <Sparkles className="text-blue-500 shrink-0 mt-0.5" size={15} />
            <div>
              <span className="text-xs font-black text-blue-900 block">Want personalized recipes?</span>
              <p className="text-[9.5px] text-blue-700 leading-relaxed mt-0.5">
                Go to the <b>24/7 AI Chatbot</b> tab and type: <i>"Create a custom meal schedule for renal diet"</i> or ask for customized cardio recipes. Our AI assistant can compile an immediate downloadable plan.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* LOWER SECTION: PERSISTENT HABIT TRACKER & DAILY CHALLENGES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6 border-t border-slate-100 pt-6">
        
        {/* Habit tracker */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              📋 Patient Habit Tracker
            </h3>
            <span className="text-[8.5px] text-slate-400 font-bold uppercase">+5 XP Per Checkoff</span>
          </div>

          <form onSubmit={handleAddHabit} className="flex gap-2">
            <input
              type="text"
              required
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="E.g. Take morning calcium pill..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 rounded-xl transition cursor-pointer"
            >
              Add Habit
            </button>
          </form>

          {/* Habit checklist */}
          <div className="space-y-1.5 max-h-52 overflow-y-auto">
            {habits.map((h) => (
              <div key={h.id} className="flex items-center justify-between p-2.5 rounded-xl border border-slate-50 hover:bg-slate-50/50 transition">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() => handleToggleHabit(h.id)}
                    className={`shrink-0 transition-all ${h.completed ? "text-emerald-500" : "text-slate-300 hover:text-blue-500"}`}
                  >
                    {h.completed ? (
                      <CheckCircle size={16} fill="currentColor" className="text-white fill-emerald-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-current"></div>
                    )}
                  </button>
                  <span className={`text-xs font-bold truncate text-slate-700 ${h.completed ? "line-through text-slate-400" : ""}`}>
                    {h.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[9px] bg-orange-50 text-orange-600 font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    🔥 {h.streak}d
                  </span>
                  <button
                    onClick={() => setHabits(habits.filter(hab => hab.id !== h.id))}
                    className="text-slate-300 hover:text-red-500 transition p-1"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Challenges (Quests) */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              🏆 Daily Health Challenges
            </h3>
            <span className="text-[8.5px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold px-2 py-0.5 rounded">
              Goal Rewards
            </span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {challenges.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-100 bg-slate-50/30">
                <div className="space-y-0.5 min-w-0 pr-2">
                  <span className="text-xs font-black text-slate-700 truncate block">{c.title}</span>
                  <div className="flex items-center gap-1.5 text-[8.5px] font-bold font-mono">
                    <span className="text-indigo-600">+{c.xpReward} XP Points</span>
                    <span>•</span>
                    {c.done ? (
                      <span className="text-emerald-600 uppercase">Completed</span>
                    ) : (
                      <span className="text-amber-500 uppercase">In Progress</span>
                    )}
                  </div>
                </div>

                {c.claimed ? (
                  <span className="text-[9px] text-slate-400 font-mono font-black uppercase shrink-0">Claimed</span>
                ) : c.done ? (
                  <button
                    onClick={() => claimChallenge(c.id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] px-2.5 py-1.5 rounded-lg transition shrink-0 cursor-pointer uppercase shadow-xs animate-pulse"
                  >
                    Claim XP
                  </button>
                ) : (
                  <span className="text-[9px] text-slate-400 font-mono font-bold uppercase shrink-0">Locked</span>
                )}
              </div>
            ))}
          </div>

          <p className="text-[9px] text-slate-400 leading-normal text-center bg-slate-50 p-2 rounded-lg">
            🎁 <b>Note:</b> Claiming challenge XP increases patient level badges and overall portal diagnostics score!
          </p>
        </div>

      </div>
    </div>
  );
}
