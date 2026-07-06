// Shared TypeScript Type Definitions for HealthConnect AI

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  bloodGroup: string;
  allergies: string[];
  chronicDiseases: string[];
  medications: string[];
  emergencyContactName: string;
  emergencyContactPhone: string;
  isAuthenticated: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  specialties: string[];
  address: string;
  location: { lat: number; lng: number };
  rating: number;
  consultationFee: number;
  insuranceAccepted: string[];
  type: "Private" | "Government";
  isOpenNow: boolean;
  phone: string;
  isVerified: boolean;
  distanceKm: number;
  travelTimeMin: number;
}

export interface MedicalRecord {
  id: string;
  title: string;
  type: "Prescription" | "Blood Report" | "MRI" | "CT Scan" | "X-Ray" | "Vaccination";
  date: string;
  fileName: string;
  fileSize: string;
  summary?: string;
  ocrText?: string;
}

export interface MedicineReminder {
  id: string;
  name: string;
  dosage: string;
  frequency: "Daily" | "Twice Daily" | "Weekly" | "As Needed";
  timing: string; // e.g. "08:00 AM"
  relationToFood: "Before Food" | "After Food" | "With Food";
  refillCount: number;
  isActive: boolean;
}

export interface Appointment {
  id: string;
  hospitalName: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  status: "Confirmed" | "Completed" | "Cancelled";
}

export interface HealthMetric {
  date: string;
  weight: number; // kg
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  bloodSugar: number; // mg/dL
  heartRate: number; // bpm
  waterIntakeCups: number; // 250ml cups
  sleepHours: number;
}

// Gemini AI response types
export interface SymptomAnalysisResult {
  diseaseSuggestions: Array<{
    name: string;
    likelihood: string;
    description: string;
    precautions: string[];
    suggestedComfortMeasures: string[];
  }>;
  urgencyLevel: "Low" | "Medium" | "High";
  recommendedSpecialist: string;
  advice: string;
  disclaimer: string;
}

export interface LabReportAnalysisResult {
  patientName: string;
  summary: string;
  parameters: Array<{
    name: string;
    value: string;
    referenceRange: string;
    status: "Normal" | "Abnormal-High" | "Abnormal-Low";
    explanation: string;
  }>;
  abnormalFindingsHighlight: string;
  recommendedSpecialist: string;
  precautions: string[];
  disclaimer: string;
}

export interface DietRecommendationResult {
  calories: number;
  waterIntakeLiters: number;
  foodsToEat: string[];
  foodsToAvoid: string[];
  mealPlan: Array<{
    mealTime: string;
    description: string;
    benefit: string;
  }>;
  lifestyleAdvice: string;
  disclaimer: string;
}

export interface ImageAnalysisResult {
  conditionDetected: string;
  likelihood: string;
  recommendedSpecialist: string;
  severityLevel: "Low" | "Medium" | "High";
  description: string;
  precautions: string[];
  hospitalsToSearch: string;
  disclaimer: string;
}

// Gamification types
export interface DailyGoal {
  id: string;
  title: string;
  points: number;
  completed: boolean;
  type: "medication" | "water" | "sleep" | "exercise" | "diet" | "vitals";
  iconName: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string; // lucide icon name
  unlocked: boolean;
  unlockedAt?: string;
  category: "streak" | "meds" | "hydration" | "diet" | "vitals" | "general";
  pointsRequired?: number;
}

export interface GamificationData {
  points: number;
  streak: number;
  lastActiveDate?: string;
  badges: Badge[];
  dailyGoals: DailyGoal[];
}

