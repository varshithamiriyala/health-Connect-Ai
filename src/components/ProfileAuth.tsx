import React, { useState } from "react";
import { UserProfile, GamificationData } from "../types";
import {
  Shield,
  User,
  Phone,
  Droplet,
  AlertCircle,
  Heart,
  CheckCircle2,
  Lock,
  Award,
  Flame,
  Trophy,
  Pill,
  Utensils,
  Zap,
  HeartPulse,
  Moon,
  Check,
  Star,
  CheckSquare,
  Square,
  Sparkles
} from "lucide-react";

interface ProfileAuthProps {
  user: UserProfile;
  onChangeUser: (user: UserProfile) => void;
  gamification: GamificationData;
  onToggleGoal: (id: string) => void;
}

const renderBadgeIcon = (name: string, size = 18, colorClass = "") => {
  switch (name) {
    case "Award": return <Award size={size} className={colorClass} />;
    case "Flame": return <Flame size={size} className={colorClass} />;
    case "Trophy": return <Trophy size={size} className={colorClass} />;
    case "Droplet": return <Droplet size={size} className={colorClass} />;
    case "Pill": return <Pill size={size} className={colorClass} />;
    case "Utensils": return <Utensils size={size} className={colorClass} />;
    case "Zap": return <Zap size={size} className={colorClass} />;
    case "HeartPulse": return <HeartPulse size={size} className={colorClass} />;
    case "Moon": return <Moon size={size} className={colorClass} />;
    default: return <Star size={size} className={colorClass} />;
  }
};

export default function ProfileAuth({ user, onChangeUser, gamification, onToggleGoal }: ProfileAuthProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [email, setEmail] = useState(user.email || "varshithamiriyala28@gmail.com");
  const [password, setPassword] = useState("••••••••");
  const [name, setName] = useState(user.name || "Varshitha Miriyala");
  const [phone, setPhone] = useState(user.phone || "+1 (555) 381-0294");
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || "O+");
  const [emergencyContactName, setEmergencyContactName] = useState(user.emergencyContactName || "Amrita Miriyala");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(user.emergencyContactPhone || "+1 (555) 902-8371");

  const [newAllergy, setNewAllergy] = useState("");
  const [newDisease, setNewDisease] = useState("");
  const [newMed, setNewMed] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeUser({
      ...user,
      isAuthenticated: true,
      name,
      email,
      phone,
      bloodGroup,
      emergencyContactName,
      emergencyContactPhone,
    });
  };

  const handleSave = () => {
    onChangeUser({
      ...user,
      name,
      phone,
      bloodGroup,
      emergencyContactName,
      emergencyContactPhone,
    });
    setIsEditing(false);
  };

  const handleAddAllergy = () => {
    if (newAllergy.trim() && !user.allergies.includes(newAllergy.trim())) {
      onChangeUser({ ...user, allergies: [...user.allergies, newAllergy.trim()] });
      setNewAllergy("");
    }
  };

  const handleRemoveAllergy = (index: number) => {
    const updated = [...user.allergies];
    updated.splice(index, 1);
    onChangeUser({ ...user, allergies: updated });
  };

  const handleAddDisease = () => {
    if (newDisease.trim() && !user.chronicDiseases.includes(newDisease.trim())) {
      onChangeUser({ ...user, chronicDiseases: [...user.chronicDiseases, newDisease.trim()] });
      setNewDisease("");
    }
  };

  const handleRemoveDisease = (index: number) => {
    const updated = [...user.chronicDiseases];
    updated.splice(index, 1);
    onChangeUser({ ...user, chronicDiseases: updated });
  };

  const handleAddMed = () => {
    if (newMed.trim() && !user.medications.includes(newMed.trim())) {
      onChangeUser({ ...user, medications: [...user.medications, newMed.trim()] });
      setNewMed("");
    }
  };

  const handleRemoveMed = (index: number) => {
    const updated = [...user.medications];
    updated.splice(index, 1);
    onChangeUser({ ...user, medications: updated });
  };

  if (!user.isAuthenticated) {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-6 py-8" id="auth_container">
        <div className="flex flex-col items-center mt-6 mb-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg mb-4 animate-pulse">
            <Heart size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">HealthConnect AI</h1>
          <p className="text-xs text-slate-500 mt-1">AI-Powered Companion & Clinical Navigator</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-3.5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Email Address</label>
              <div className="relative">
                <Shield size={16} className="absolute left-3 top-3.5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="name@healthcare.org"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            id="login_btn"
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl py-3 text-sm font-semibold hover:opacity-95 transition-all shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 size={18} />
            Initialize Sandbox Account
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-slate-400">
            Forgot Password? <span className="text-blue-500 cursor-pointer hover:underline">Reset here</span>
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="w-8 h-[1px] bg-slate-200"></span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Secure Google Sign-In</span>
            <span className="w-8 h-[1px] bg-slate-200"></span>
          </div>
          <button
            type="button"
            onClick={() => onChangeUser({ ...user, isAuthenticated: true })}
            className="mt-3 w-full border border-slate-200 bg-white rounded-xl py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.29 1.5-.14 3.03-.97 4.22v3.51h6.32c3.69-3.4 5.79-8.42 5.79-13.58z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-6.32-3.51c-1.75 1.18-3.99 1.88-6.14 1.88-4.73 0-8.73-3.19-10.15-7.48H.92v3.63C3.04 19.86 7.19 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M1.85 11.98A11.51 11.51 0 011.85 8v-.03H.92V4.34c-1.22 2.4-1.92 5.12-1.92 7.66s.7 5.26 1.92 7.66l6.32-3.63a7.1 7.1 0 010-4.05z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.96 1.19 15.24 0 12 0 7.19 0 3.04 4.14.92 8.35l6.32 3.63c1.42-4.29 5.42-7.48 10.15-7.48z"
              />
            </svg>
            Sign In with Google
          </button>
        </div>

        <div className="mt-auto pt-6 text-center text-[10px] text-slate-400 italic">
          Disclaimer: AI-generated health suggestions are for informational purposes only. Consult a qualified clinical doctor for actual treatments.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto px-5 py-6" id="profile_container">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-800">My Medical Profile</h2>
        <button
          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          className="text-xs font-semibold px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition"
        >
          {isEditing ? "Save Changes" : "Edit Profile"}
        </button>
      </div>

      <div className="space-y-4">
        {/* Bio Card */}
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
            {name ? name.charAt(0) : "U"}
          </div>
          <div>
            {isEditing ? (
              <input
                type="text"
                className="text-sm font-semibold border-b border-slate-300 focus:outline-none focus:border-blue-500 text-slate-800 py-0.5"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            ) : (
              <h3 className="font-semibold text-slate-800 text-sm">{name}</h3>
            )}
            <p className="text-xs text-slate-400 mt-0.5">{email}</p>
          </div>
        </div>

        {/* Essential Vitals Form */}
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Emergency Core Fields</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-slate-500 font-medium uppercase mb-1">Blood Group</label>
              {isEditing ? (
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded p-1.5 focus:outline-none text-slate-800 font-semibold"
                >
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1.5 rounded-lg text-xs font-bold w-max">
                  <Droplet size={14} />
                  {bloodGroup}
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 font-medium uppercase mb-1">Phone Number</label>
              {isEditing ? (
                <input
                  type="text"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded p-1.5 focus:outline-none text-slate-800"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              ) : (
                <span className="text-xs text-slate-700 font-medium">{phone}</span>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h5 className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Emergency SOS Contact</h5>
            <div className="space-y-1">
              {isEditing ? (
                <div className="space-y-1">
                  <input
                    type="text"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded p-1.5 focus:outline-none text-slate-800 placeholder-slate-400"
                    placeholder="Contact Name"
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                  />
                  <input
                    type="text"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded p-1.5 focus:outline-none text-slate-800 placeholder-slate-400"
                    placeholder="Contact Phone"
                    value={emergencyContactPhone}
                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-slate-700 bg-slate-50 rounded-lg p-2 border border-slate-100">
                  <span className="font-semibold">{emergencyContactName}</span>
                  <span className="text-slate-500 font-medium flex items-center gap-1">
                    <Phone size={12} className="text-blue-500" />
                    {emergencyContactPhone}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chronic Conditions & Allergies */}
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-4">
          {/* Chronic Diseases */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Heart size={12} className="text-red-500" /> Chronic Conditions
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {user.chronicDiseases.length === 0 && (
                <span className="text-xs text-slate-400 italic">No declared chronic medical disorders.</span>
              )}
              {user.chronicDiseases.map((disease, idx) => (
                <span key={disease} className="bg-purple-50 text-purple-700 border border-purple-100 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1">
                  {disease}
                  <button onClick={() => handleRemoveDisease(idx)} className="text-purple-400 hover:text-purple-800 font-bold ml-1">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add condition, e.g., Diabetes"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
                value={newDisease}
                onChange={(e) => setNewDisease(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddDisease()}
              />
              <button onClick={handleAddDisease} className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition">+</button>
            </div>
          </div>

          {/* Allergies */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <AlertCircle size={12} className="text-orange-500" /> Drug & Food Allergies
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {user.allergies.length === 0 && (
                <span className="text-xs text-slate-400 italic">No drug or environmental allergies logged.</span>
              )}
              {user.allergies.map((allergy, idx) => (
                <span key={allergy} className="bg-orange-50 text-orange-700 border border-orange-100 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1">
                  {allergy}
                  <button onClick={() => handleRemoveAllergy(idx)} className="text-orange-400 hover:text-orange-800 font-bold ml-1">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add allergy, e.g., Penicillin"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddAllergy()}
              />
              <button onClick={handleAddAllergy} className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition">+</button>
            </div>
          </div>

          {/* Medications */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 size={12} className="text-emerald-500" /> Regular Medications
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {user.medications.length === 0 && (
                <span className="text-xs text-slate-400 italic">No regular therapeutic drugs logged.</span>
              )}
              {user.medications.map((med, idx) => (
                <span key={med} className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1">
                  {med}
                  <button onClick={() => handleRemoveMed(idx)} className="text-emerald-400 hover:text-emerald-800 font-bold ml-1">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add medicine, e.g., Metformin 500mg"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
                value={newMed}
                onChange={(e) => setNewMed(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddMed()}
              />
              <button onClick={handleAddMed} className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition">+</button>
            </div>
          </div>
        </div>

        {/* GAMIFICATION ENGINE: LEVELS, DAILY GOALS, AND BADGES */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-indigo-900/60 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-indigo-900/40 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="text-yellow-400 animate-bounce" size={20} />
              <div>
                <h4 className="text-sm font-bold tracking-tight text-white">Clinical Gamification</h4>
                <p className="text-[9.5px] text-slate-400 font-mono">Unlock habits, earn therapeutic rewards</p>
              </div>
            </div>
            <div className="bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/30 flex items-center gap-1 text-[10px] font-bold">
              <Flame size={12} className="animate-pulse" />
              <span>{gamification.streak} Day Streak</span>
            </div>
          </div>

          {/* Level Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-end text-xs">
              <span className="font-extrabold text-blue-300">Level {Math.floor(gamification.points / 50) + 1} Patient</span>
              <span className="text-[10px] text-slate-400 font-mono font-bold">
                {gamification.points % 50} / 50 XP
              </span>
            </div>
            <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden p-[1px] border border-slate-700">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((gamification.points % 50) / 50) * 100)}%` }}
              ></div>
            </div>
            <p className="text-[9px] text-slate-400 text-right">
              Lifetime Points: <b className="text-white font-mono">{gamification.points} pts</b>
            </p>
          </div>

          {/* Daily Goal Checklist */}
          <div className="space-y-2 pt-1">
            <h5 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
              <Sparkles size={11} className="text-yellow-400" /> Today's Health Quest
            </h5>
            <div className="space-y-1.5">
              {gamification.dailyGoals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => onToggleGoal(goal.id)}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                    goal.completed
                      ? "bg-emerald-950/40 border-emerald-900/60 text-emerald-300"
                      : "bg-slate-900/40 border-slate-800 text-slate-300 hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={goal.completed ? "text-emerald-400" : "text-slate-500"}>
                      {goal.completed ? (
                        <CheckSquare size={16} fill="currentColor" className="text-emerald-950 fill-emerald-400" />
                      ) : (
                        <Square size={16} />
                      )}
                    </div>
                    <span className={`text-[11px] font-semibold truncate ${goal.completed ? "line-through opacity-80" : ""}`}>
                      {goal.title}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold shrink-0 px-1.5 py-0.25 rounded ${
                    goal.completed ? "bg-emerald-900/50 text-emerald-400" : "bg-slate-800 text-slate-400"
                  }`}>
                    {goal.completed ? "Done" : `+${goal.points} XP`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Badges Achievements */}
          <div className="space-y-2 pt-2 border-t border-indigo-950">
            <h5 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center justify-between">
              <span>Unlocked Badges & Medals</span>
              <span className="text-[9px] text-indigo-400 font-mono font-bold">
                {gamification.badges.filter(b => b.unlocked).length} / {gamification.badges.length} Unlocked
              </span>
            </h5>
            
            <div className="grid grid-cols-2 gap-2">
              {gamification.badges.map((badge) => {
                const isUnlocked = badge.unlocked;
                return (
                  <div
                    key={badge.id}
                    className={`p-2.5 rounded-xl border flex gap-2 items-start transition-all relative ${
                      isUnlocked
                        ? "bg-slate-800/60 border-indigo-800/80 text-white"
                        : "bg-slate-900/30 border-slate-900 text-slate-500 opacity-50"
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      isUnlocked
                        ? "bg-gradient-to-tr from-indigo-600 to-blue-500 text-white shadow-sm"
                        : "bg-slate-800 text-slate-600"
                    }`}>
                      {renderBadgeIcon(badge.iconName, 14, isUnlocked ? "text-white animate-pulse" : "")}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold block truncate text-slate-200">
                        {badge.title}
                      </span>
                      <p className="text-[8px] text-slate-400 leading-tight mt-0.5 line-clamp-2">
                        {badge.description}
                      </p>
                      {isUnlocked && (
                        <span className="text-[7.5px] text-emerald-400 font-bold block mt-1">
                          ✓ Earned {badge.unlockedAt}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={() => onChangeUser({ ...user, isAuthenticated: false })}
          className="w-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl py-2.5 text-xs font-semibold transition"
        >
          Sign Out of Sandbox
        </button>
      </div>
    </div>
  );
}
