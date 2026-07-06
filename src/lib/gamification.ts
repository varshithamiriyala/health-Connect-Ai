import { GamificationData, DailyGoal, Badge } from "../types";

export const DEFAULT_BADGES: Badge[] = [
  {
    id: "badge_first_steps",
    title: "First Steps",
    description: "Earn your first points by completing any healthy habit goal!",
    iconName: "Award",
    unlocked: false,
    category: "general"
  },
  {
    id: "badge_hydration_hero",
    title: "Hydration Hero",
    description: "Drink 8 or more cups of water and record it in your vitals!",
    iconName: "Droplet",
    unlocked: false,
    category: "hydration"
  },
  {
    id: "badge_pill_patrol",
    title: "Medication Master",
    description: "Successfully check off and take all scheduled medications!",
    iconName: "Pill",
    unlocked: false,
    category: "meds"
  },
  {
    id: "badge_streak_starter",
    title: "Streak Starter",
    description: "Maintain a 3-day streak of completing healthy habits!",
    iconName: "Flame",
    unlocked: false,
    category: "streak"
  },
  {
    id: "badge_streak_champion",
    title: "Streak Champion",
    description: "Unlock by maintaining an incredible 7-day health goal streak!",
    iconName: "Zap",
    unlocked: false,
    category: "streak"
  },
  {
    id: "badge_diet_pioneer",
    title: "Therapeutic Gourmet",
    description: "Log your daily diet, or generate a customized clinical diet plan!",
    iconName: "Utensils",
    unlocked: false,
    category: "diet"
  },
  {
    id: "badge_vitals_vanguard",
    title: "Vitals Vanguard",
    description: "Record your blood pressure, sugar, and heart rate in the tracker!",
    iconName: "HeartPulse",
    unlocked: false,
    category: "vitals"
  },
  {
    id: "badge_points_centurion",
    title: "Points Centurion",
    description: "Reach a lifetime high of 100 or more health points!",
    iconName: "Trophy",
    unlocked: false,
    category: "general",
    pointsRequired: 100
  }
];

export const DEFAULT_DAILY_GOALS: DailyGoal[] = [
  {
    id: "goal_meds",
    title: "Take daily prescription medication on time",
    points: 15,
    completed: false,
    type: "medication",
    iconName: "Pill"
  },
  {
    id: "goal_water",
    title: "Drink at least 8 cups of water (Hydration)",
    points: 15,
    completed: false,
    type: "water",
    iconName: "Droplet"
  },
  {
    id: "goal_vitals",
    title: "Record blood pressure & sugar in Vitals Hub",
    points: 15,
    completed: false,
    type: "vitals",
    iconName: "HeartPulse"
  },
  {
    id: "goal_diet",
    title: "Log customized clinical diet or meals",
    points: 10,
    completed: false,
    type: "diet",
    iconName: "Utensils"
  },
  {
    id: "goal_sleep",
    title: "Achieve 7-8 hours of sleep",
    points: 10,
    completed: false,
    type: "sleep",
    iconName: "Moon"
  },
  {
    id: "goal_exercise",
    title: "Complete 30 minutes of aerobic exercise",
    points: 20,
    completed: false,
    type: "exercise",
    iconName: "Flame"
  }
];

export const INITIAL_GAMIFICATION_DATA: GamificationData = {
  points: 45, // give them some initial points to feel progressive
  streak: 2,  // start them with a 2-day streak so completing a goal unlocks the 3-day badge easily!
  lastActiveDate: new Date().toISOString().split("T")[0],
  badges: DEFAULT_BADGES,
  dailyGoals: DEFAULT_DAILY_GOALS
};

// Check if any badges can be unlocked based on updated data
export function checkAndUnlockBadges(data: GamificationData): { updatedBadges: Badge[]; newlyUnlocked: Badge[] } {
  const newlyUnlocked: Badge[] = [];
  const updatedBadges = data.badges.map((badge) => {
    if (badge.unlocked) return badge;

    let shouldUnlock = false;

    if (badge.id === "badge_first_steps" && data.points > 45) {
      shouldUnlock = true;
    } else if (badge.id === "badge_hydration_hero") {
      // Checked if water goal is completed
      const waterGoal = data.dailyGoals.find(g => g.type === "water");
      if (waterGoal?.completed) {
        shouldUnlock = true;
      }
    } else if (badge.id === "badge_pill_patrol") {
      const medsGoal = data.dailyGoals.find(g => g.type === "medication");
      if (medsGoal?.completed) {
        shouldUnlock = true;
      }
    } else if (badge.id === "badge_streak_starter" && data.streak >= 3) {
      shouldUnlock = true;
    } else if (badge.id === "badge_streak_champion" && data.streak >= 7) {
      shouldUnlock = true;
    } else if (badge.id === "badge_diet_pioneer") {
      const dietGoal = data.dailyGoals.find(g => g.type === "diet");
      if (dietGoal?.completed) {
        shouldUnlock = true;
      }
    } else if (badge.id === "badge_vitals_vanguard") {
      const vitalsGoal = data.dailyGoals.find(g => g.type === "vitals");
      if (vitalsGoal?.completed) {
        shouldUnlock = true;
      }
    } else if (badge.id === "badge_points_centurion" && data.points >= 100) {
      shouldUnlock = true;
    }

    if (shouldUnlock) {
      const unlockedBadge = {
        ...badge,
        unlocked: true,
        unlockedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      };
      newlyUnlocked.push(unlockedBadge);
      return unlockedBadge;
    }

    return badge;
  });

  return { updatedBadges, newlyUnlocked };
}
