import type {
  ActivityLevel,
  FitnessGoal,
  FitnessTask,
  Gender,
  GpsActivityType,
  GpsCoordinate,
  WorkoutExerciseLog,
} from '@/types/fitness';

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPastDateKeys(days: number, from: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(from);
    d.setDate(d.getDate() - i);
    keys.push(getDateKey(d));
  }
  return keys;
}

export function calculateBmi(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

/**
 * Mifflin-St Jeor Equation for Basal Metabolic Rate (kcal/day)
 */
export function calculateBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === 'male') return Math.round(base + 5);
  if (gender === 'female') return Math.round(base - 161);
  return Math.round(base - 78);
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export function calculateDailyTargets(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
}) {
  const bmr = calculateBmr(params.weightKg, params.heightCm, params.age, params.gender);
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[params.activityLevel]);

  let dailyCalorieGoal = tdee;
  if (params.fitnessGoal === 'lose') dailyCalorieGoal = Math.max(1300, tdee - 400);
  if (params.fitnessGoal === 'gain') dailyCalorieGoal = tdee + 350;

  // Macro split: ~30% protein, ~45% carbs, ~25% fat
  const dailyProteinGoalG = Math.round((dailyCalorieGoal * 0.3) / 4);
  const dailyCarbsGoalG = Math.round((dailyCalorieGoal * 0.45) / 4);
  const dailyFatGoalG = Math.round((dailyCalorieGoal * 0.25) / 9);

  // Hydration ~35 ml per kg, clamped to reasonable range
  const dailyWaterMlGoal = Math.min(4500, Math.max(2000, Math.round((params.weightKg * 35) / 250) * 250));

  const stepGoalMap: Record<ActivityLevel, number> = {
    sedentary: 6500,
    light: 8000,
    moderate: 10000,
    active: 12000,
    athlete: 14000,
  };

  return {
    bmr,
    tdee,
    dailyCalorieGoal,
    dailyProteinGoalG,
    dailyCarbsGoalG,
    dailyFatGoalG,
    dailyWaterMlGoal,
    dailyStepGoal: stepGoalMap[params.activityLevel],
    dailyActiveMinutesGoal: params.activityLevel === 'sedentary' ? 30 : 45,
  };
}

/**
 * Haversine distance between two GPS coordinates in meters.
 */
export function haversineMeters(a: GpsCoordinate, b: GpsCoordinate): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export function calculateRouteDistanceMeters(route: GpsCoordinate[]): number {
  if (route.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const seg = haversineMeters(route[i - 1], route[i]);
    // Filter out tiny GPS jitter (< 1.5m) or impossible jumps (> 120m per ping)
    if (seg >= 1.5 && seg <= 120) {
      total += seg;
    }
  }
  return Math.round(total);
}

export function calculatePaceSecPerKm(distanceMeters: number, durationSec: number): number {
  if (distanceMeters < 10 || durationSec <= 0) return 0;
  return Math.round(durationSec / (distanceMeters / 1000));
}

export function formatPace(secPerKm: number): string {
  if (!secPerKm || !Number.isFinite(secPerKm) || secPerKm <= 0) return '--:--';
  const clamped = Math.min(secPerKm, 5999);
  const mins = Math.floor(clamped / 60);
  const secs = Math.round(clamped % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const GPS_MET: Record<GpsActivityType, number> = {
  walk: 3.8,
  run: 9.8,
  cycle: 7.5,
};

export function estimateGpsCalories(
  activityType: GpsActivityType,
  durationSec: number,
  weightKg: number
): number {
  if (durationSec <= 0 || weightKg <= 0) return 0;
  const hours = durationSec / 3600;
  return Math.round(GPS_MET[activityType] * weightKg * hours);
}

export function estimateStepCalories(steps: number, weightKg: number = 70): number {
  if (steps <= 0) return 0;
  const factor = Math.max(0.6, weightKg / 70);
  return Math.round(steps * 0.04 * factor);
}

export function calculateWorkoutVolume(exercises: WorkoutExerciseLog[]): {
  totalVolumeKg: number;
  totalSets: number;
} {
  let totalVolumeKg = 0;
  let totalSets = 0;
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.completed) {
        totalSets += 1;
        totalVolumeKg += Math.max(0, set.reps) * Math.max(0, set.weightKg);
      }
    }
  }
  return {
    totalVolumeKg: Math.round(totalVolumeKg),
    totalSets,
  };
}

/**
 * Epley formula for estimated 1-Rep Max
 */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg);
  return Math.round(weightKg * (1 + reps / 30));
}

export function kgToLb(kg: number): number {
  return Number((kg * 2.20462).toFixed(1));
}

export function kmToMiles(km: number): number {
  return Number((km * 0.621371).toFixed(2));
}

export function isTaskCompletedOnDate(task: FitnessTask, dateKey: string): boolean {
  return task.recurringDaily ? task.completedDates.includes(dateKey) : task.completed;
}
