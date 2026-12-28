export type ThemeMode = 'dark' | 'light' | 'system';
export type LanguageCode = 'en' | 'bn';
export type UnitSystem = 'metric' | 'imperial';
export type Gender = 'male' | 'female' | 'other';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type FitnessGoal = 'lose' | 'maintain' | 'gain';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'cardio';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type GpsActivityType = 'run' | 'walk' | 'cycle';

export interface UserProfile {
  uid: string;
  isGuest: boolean;
  email?: string;
  name: string;
  gender: Gender;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
  dailyStepGoal: number;
  dailyCalorieGoal: number;
  dailyActiveMinutesGoal: number;
  dailyWaterMlGoal: number;
  dailyProteinGoalG: number;
  dailyCarbsGoalG: number;
  dailyFatGoalG: number;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DailySummary {
  date: string; // YYYY-MM-DD
  steps: number;
  activeMinutes: number;
  caloriesBurned: number;
  waterMl: number;
  updatedAt: string;
}

export interface ExerciseDefinition {
  id: string;
  nameEn: string;
  nameBn: string;
  muscleGroup: MuscleGroup;
  equipment: 'bodyweight' | 'dumbbell' | 'barbell' | 'machine' | 'cable' | 'cardio';
  defaultRestSec: number;
  caloriesPerMin: number;
}

export interface WorkoutSetLog {
  id: string;
  reps: number;
  weightKg: number;
  completed: boolean;
  isPR?: boolean;
}

export interface WorkoutExerciseLog {
  id: string;
  exerciseId: string;
  nameEn: string;
  nameBn: string;
  muscleGroup: MuscleGroup;
  sets: WorkoutSetLog[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  totalVolumeKg: number;
  totalSets: number;
  estimatedCalories: number;
  exercises: WorkoutExerciseLog[];
}

export interface WorkoutTemplate {
  id: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  exerciseIds: string[];
  estimatedMin: number;
}

export interface GpsCoordinate {
  latitude: number;
  longitude: number;
  timestamp: number;
  altitude?: number | null;
}

export interface GpsSession {
  id: string;
  activityType: GpsActivityType;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  distanceMeters: number;
  avgPaceSecPerKm: number;
  caloriesBurned: number;
  route: GpsCoordinate[];
}

export interface FoodItem {
  id: string;
  nameEn: string;
  nameBn: string;
  servingEn: string;
  servingBn: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  category: 'bengali' | 'protein' | 'grain' | 'fruit' | 'drink' | 'custom';
  isCustom?: boolean;
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  foodId: string;
  nameEn: string;
  nameBn: string;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  loggedAt: string;
}

export interface WeightLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bmi: number;
  note?: string;
}

export type TaskCategory =
  | 'workout'
  | 'nutrition'
  | 'hydration'
  | 'recovery'
  | 'personal';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface FitnessTask {
  id: string;
  title: string;
  notes?: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueTime?: string;
  recurringDaily: boolean;
  completedDates: string[]; // YYYY-MM-DD keys for daily recurring tasks
  completed: boolean; // for one-off tasks
  createdAt: string;
  updatedAt: string;
}
