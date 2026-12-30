import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getExerciseById } from '@/data/exercises';
import {
  deleteRemoteFoodLog,
  deleteRemoteTask,
  pullUserCloudSnapshot,
  syncCustomFood,
  syncDailySummary,
  syncFoodLog,
  syncGpsSession,
  syncTask,
  syncUserProfile,
  syncWeightLog,
  syncWorkoutSession,
} from '@/services/firebase/syncService';
import type {
  ActivityLevel,
  DailySummary,
  FitnessGoal,
  FitnessTask,
  FoodItem,
  FoodLogEntry,
  Gender,
  GpsActivityType,
  GpsCoordinate,
  GpsSession,
  MealType,
  TaskCategory,
  TaskPriority,
  UserProfile,
  WeightLogEntry,
  WorkoutExerciseLog,
  WorkoutSession,
} from '@/types/fitness';
import {
  calculateBmi,
  calculateDailyTargets,
  calculatePaceSecPerKm,
  calculateWorkoutVolume,
  estimateGpsCalories,
  estimateOneRepMax,
  estimateStepCalories,
  getDateKey,
} from '@/utils/fitnessMath';

export interface ActiveWorkoutDraft {
  title: string;
  startedAt: string;
  exercises: WorkoutExerciseLog[];
  restEndsAt: number | null;
}

interface FitnessState {
  hydrated: boolean;
  profile: UserProfile | null;
  dailySummaries: Record<string, DailySummary>;
  workouts: WorkoutSession[];
  activeWorkout: ActiveWorkoutDraft | null;
  gpsSessions: GpsSession[];
  foodLogs: FoodLogEntry[];
  customFoods: FoodItem[];
  weightLogs: WeightLogEntry[];
  tasks: FitnessTask[];

  setHydrated: (hydrated: boolean) => void;
  startGuestSession: (name?: string) => void;
  setAuthenticatedUser: (uid: string, email?: string, name?: string) => Promise<void>;
  signOutLocal: () => void;

  completeOnboarding: (input: {
    name: string;
    gender: Gender;
    age: number;
    heightCm: number;
    currentWeightKg: number;
    targetWeightKg: number;
    activityLevel: ActivityLevel;
    fitnessGoal: FitnessGoal;
  }) => void;
  updateDailyGoals: (goals: {
    dailyStepGoal?: number;
    dailyCalorieGoal?: number;
    dailyWaterMlGoal?: number;
    dailyActiveMinutesGoal?: number;
  }) => void;
  resetOnboardingFlag: () => void;

  // Daily Activity & Hydration
  setTodaySteps: (steps: number) => void;
  addTodaySteps: (delta: number) => void;
  addWaterMl: (deltaMl: number) => void;

  // Workouts
  startWorkout: (title: string, exerciseIds?: string[]) => void;
  addExerciseToActive: (exerciseId: string) => void;
  removeExerciseFromActive: (exerciseLogId: string) => void;
  addSetToExercise: (exerciseLogId: string) => void;
  updateSetValue: (
    exerciseLogId: string,
    setId: string,
    patch: { reps?: number; weightKg?: number }
  ) => void;
  toggleSetCompleted: (exerciseLogId: string, setId: string) => void;
  clearRestTimer: () => void;
  discardActiveWorkout: () => void;
  finishActiveWorkout: () => WorkoutSession | null;

  // GPS
  saveGpsSession: (input: {
    activityType: GpsActivityType;
    startedAt: string;
    durationSec: number;
    distanceMeters: number;
    route: GpsCoordinate[];
  }) => GpsSession;

  // Nutrition
  logFood: (food: FoodItem, mealType: MealType, servings: number, date?: string) => void;
  deleteFoodLog: (logId: string) => void;
  addCustomFood: (food: Omit<FoodItem, 'id' | 'isCustom' | 'category'>) => FoodItem;

  // Weight & PRs
  logWeight: (weightKg: number, note?: string) => void;
  getPersonalRecords: () => { exerciseId: string; nameEn: string; nameBn: string; maxWeightKg: number; bestOneRm: number }[];
  getCurrentStreak: () => number;

  // Daily Tasks & Routine Manager
  addTask: (input: {
    title: string;
    notes?: string;
    category: TaskCategory;
    priority: TaskPriority;
    dueTime?: string;
    recurringDaily: boolean;
  }) => FitnessTask;
  toggleTask: (taskId: string, date?: string) => void;
  deleteTask: (taskId: string) => void;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function ensureDaily(
  summaries: Record<string, DailySummary>,
  date: string
): DailySummary {
  return (
    summaries[date] ?? {
      date,
      steps: 0,
      activeMinutes: 0,
      caloriesBurned: 0,
      waterMl: 0,
      updatedAt: new Date().toISOString(),
    }
  );
}

function buildExerciseLog(exerciseId: string): WorkoutExerciseLog | null {
  const def = getExerciseById(exerciseId);
  if (!def) return null;
  return {
    id: makeId('wex'),
    exerciseId: def.id,
    nameEn: def.nameEn,
    nameBn: def.nameBn,
    muscleGroup: def.muscleGroup,
    sets: [
      { id: makeId('set'), reps: 10, weightKg: def.equipment === 'bodyweight' ? 0 : 20, completed: false },
      { id: makeId('set'), reps: 10, weightKg: def.equipment === 'bodyweight' ? 0 : 20, completed: false },
      { id: makeId('set'), reps: 10, weightKg: def.equipment === 'bodyweight' ? 0 : 20, completed: false },
    ],
  };
}

export const useFitnessStore = create<FitnessState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      profile: null,
      dailySummaries: {},
      workouts: [],
      activeWorkout: null,
      gpsSessions: [],
      foodLogs: [],
      customFoods: [],
      weightLogs: [],
      tasks: [],

      setHydrated: (hydrated) => set({ hydrated }),

      startGuestSession: (name = 'Athlete') => {
        const now = new Date().toISOString();
        const targets = calculateDailyTargets({
          weightKg: 70,
          heightCm: 172,
          age: 25,
          gender: 'male',
          activityLevel: 'moderate',
          fitnessGoal: 'maintain',
        });
        set({
          profile: {
            uid: `guest_${Date.now()}`,
            isGuest: true,
            name,
            gender: 'male',
            age: 25,
            heightCm: 172,
            currentWeightKg: 70,
            targetWeightKg: 68,
            activityLevel: 'moderate',
            fitnessGoal: 'maintain',
            ...targets,
            onboardingCompleted: false,
            createdAt: now,
            updatedAt: now,
          },
        });
      },

      setAuthenticatedUser: async (uid, email, name) => {
        const cloud = await pullUserCloudSnapshot(uid);
        if (cloud?.profile) {
          set({
            profile: cloud.profile,
            dailySummaries: cloud.dailySummaries,
            workouts: cloud.workouts,
            gpsSessions: cloud.gpsSessions,
            foodLogs: cloud.foodLogs,
            weightLogs: cloud.weightLogs,
            customFoods: cloud.customFoods,
            tasks: cloud.tasks ?? [],
          });
          return;
        }
        const now = new Date().toISOString();
        const existing = get().profile;
        const targets = calculateDailyTargets({
          weightKg: existing?.currentWeightKg ?? 70,
          heightCm: existing?.heightCm ?? 172,
          age: existing?.age ?? 25,
          gender: existing?.gender ?? 'male',
          activityLevel: existing?.activityLevel ?? 'moderate',
          fitnessGoal: existing?.fitnessGoal ?? 'maintain',
        });
        const nextProfile: UserProfile = {
          uid,
          isGuest: false,
          email,
          name: name || existing?.name || email?.split('@')[0] || 'Athlete',
          gender: existing?.gender ?? 'male',
          age: existing?.age ?? 25,
          heightCm: existing?.heightCm ?? 172,
          currentWeightKg: existing?.currentWeightKg ?? 70,
          targetWeightKg: existing?.targetWeightKg ?? 68,
          activityLevel: existing?.activityLevel ?? 'moderate',
          fitnessGoal: existing?.fitnessGoal ?? 'maintain',
          ...targets,
          onboardingCompleted: existing?.onboardingCompleted ?? false,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        set({ profile: nextProfile });
        void syncUserProfile(nextProfile);
      },

      signOutLocal: () => {
        set({
          profile: null,
          activeWorkout: null,
        });
      },

      completeOnboarding: (input) => {
        const prev = get().profile;
        const now = new Date().toISOString();
        const targets = calculateDailyTargets({
          weightKg: input.currentWeightKg,
          heightCm: input.heightCm,
          age: input.age,
          gender: input.gender,
          activityLevel: input.activityLevel,
          fitnessGoal: input.fitnessGoal,
        });

        const nextProfile: UserProfile = {
          uid: prev?.uid ?? `guest_${Date.now()}`,
          isGuest: prev?.isGuest ?? true,
          email: prev?.email,
          name: input.name.trim() || 'Athlete',
          gender: input.gender,
          age: input.age,
          heightCm: input.heightCm,
          currentWeightKg: input.currentWeightKg,
          targetWeightKg: input.targetWeightKg,
          activityLevel: input.activityLevel,
          fitnessGoal: input.fitnessGoal,
          dailyStepGoal: targets.dailyStepGoal,
          dailyCalorieGoal: targets.dailyCalorieGoal,
          dailyActiveMinutesGoal: targets.dailyActiveMinutesGoal,
          dailyWaterMlGoal: targets.dailyWaterMlGoal,
          dailyProteinGoalG: targets.dailyProteinGoalG,
          dailyCarbsGoalG: targets.dailyCarbsGoalG,
          dailyFatGoalG: targets.dailyFatGoalG,
          onboardingCompleted: true,
          createdAt: prev?.createdAt ?? now,
          updatedAt: now,
        };

        const today = getDateKey();
        const initialWeightEntry: WeightLogEntry = {
          id: makeId('wt'),
          date: today,
          weightKg: input.currentWeightKg,
          bmi: calculateBmi(input.currentWeightKg, input.heightCm),
        };

        const existingWeightLogs = get().weightLogs;
        const nextWeights =
          existingWeightLogs.length === 0 ? [initialWeightEntry] : existingWeightLogs;

        const existingTasks = get().tasks;
        const starterTasks: FitnessTask[] =
          existingTasks.length > 0
            ? existingTasks
            : [
                {
                  id: makeId('tsk'),
                  title: 'Drink 500ml water right after waking up',
                  category: 'hydration',
                  priority: 'high',
                  dueTime: '07:00',
                  recurringDaily: true,
                  completedDates: [],
                  completed: false,
                  createdAt: now,
                  updatedAt: now,
                },
                {
                  id: makeId('tsk'),
                  title: 'Complete 30 min workout or walk',
                  category: 'workout',
                  priority: 'high',
                  dueTime: '18:00',
                  recurringDaily: true,
                  completedDates: [],
                  completed: false,
                  createdAt: now,
                  updatedAt: now,
                },
                {
                  id: makeId('tsk'),
                  title: 'Hit daily protein goal',
                  category: 'nutrition',
                  priority: 'medium',
                  dueTime: '20:30',
                  recurringDaily: true,
                  completedDates: [],
                  completed: false,
                  createdAt: now,
                  updatedAt: now,
                },
                {
                  id: makeId('tsk'),
                  title: '7–8 hours quality sleep',
                  category: 'recovery',
                  priority: 'low',
                  dueTime: '23:00',
                  recurringDaily: true,
                  completedDates: [],
                  completed: false,
                  createdAt: now,
                  updatedAt: now,
                },
              ];

        set({
          profile: nextProfile,
          weightLogs: nextWeights,
          tasks: starterTasks,
        });

        void syncUserProfile(nextProfile);
        if (existingWeightLogs.length === 0) {
          void syncWeightLog(nextProfile.uid, nextProfile.isGuest, initialWeightEntry);
        }
        if (existingTasks.length === 0) {
          starterTasks.forEach((task) => {
            void syncTask(nextProfile.uid, nextProfile.isGuest, task);
          });
        }
      },

      updateDailyGoals: (goals) => {
        const profile = get().profile;
        if (!profile) return;
        const nextProfile: UserProfile = {
          ...profile,
          ...goals,
          updatedAt: new Date().toISOString(),
        };
        set({ profile: nextProfile });
        void syncUserProfile(nextProfile);
      },

      resetOnboardingFlag: () => {
        const profile = get().profile;
        if (!profile) return;
        set({ profile: { ...profile, onboardingCompleted: false } });
      },

      setTodaySteps: (steps) => {
        const today = getDateKey();
        const current = ensureDaily(get().dailySummaries, today);
        const safeSteps = Math.max(current.steps, Math.round(steps));
        const deltaSteps = safeSteps - current.steps;
        if (deltaSteps <= 0) return;
        const weight = get().profile?.currentWeightKg ?? 70;
        const extraCals = estimateStepCalories(deltaSteps, weight);
        const next: DailySummary = {
          ...current,
          steps: safeSteps,
          caloriesBurned: current.caloriesBurned + extraCals,
          activeMinutes: Math.max(current.activeMinutes, Math.round(safeSteps / 110)),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          dailySummaries: { ...s.dailySummaries, [today]: next },
        }));
        const p = get().profile;
        void syncDailySummary(p?.uid, p?.isGuest, next);
      },

      addTodaySteps: (delta) => {
        const today = getDateKey();
        const current = ensureDaily(get().dailySummaries, today);
        const nextSteps = Math.max(0, current.steps + delta);
        const weight = get().profile?.currentWeightKg ?? 70;
        const extraCals = estimateStepCalories(Math.max(0, delta), weight);
        const next: DailySummary = {
          ...current,
          steps: nextSteps,
          caloriesBurned: current.caloriesBurned + extraCals,
          activeMinutes: current.activeMinutes + Math.max(1, Math.round(delta / 110)),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          dailySummaries: { ...s.dailySummaries, [today]: next },
        }));
        const p = get().profile;
        void syncDailySummary(p?.uid, p?.isGuest, next);
      },

      addWaterMl: (deltaMl) => {
        const today = getDateKey();
        const current = ensureDaily(get().dailySummaries, today);
        const next: DailySummary = {
          ...current,
          waterMl: Math.max(0, current.waterMl + deltaMl),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          dailySummaries: { ...s.dailySummaries, [today]: next },
        }));
        const p = get().profile;
        void syncDailySummary(p?.uid, p?.isGuest, next);
      },

      startWorkout: (title, exerciseIds = []) => {
        const exercises = exerciseIds
          .map((id) => buildExerciseLog(id))
          .filter((x): x is WorkoutExerciseLog => x !== null);
        set({
          activeWorkout: {
            title,
            startedAt: new Date().toISOString(),
            exercises,
            restEndsAt: null,
          },
        });
      },

      addExerciseToActive: (exerciseId) => {
        const active = get().activeWorkout;
        const log = buildExerciseLog(exerciseId);
        if (!active || !log) return;
        set({
          activeWorkout: {
            ...active,
            exercises: [...active.exercises, log],
          },
        });
      },

      removeExerciseFromActive: (exerciseLogId) => {
        const active = get().activeWorkout;
        if (!active) return;
        set({
          activeWorkout: {
            ...active,
            exercises: active.exercises.filter((e) => e.id !== exerciseLogId),
          },
        });
      },

      addSetToExercise: (exerciseLogId) => {
        const active = get().activeWorkout;
        if (!active) return;
        set({
          activeWorkout: {
            ...active,
            exercises: active.exercises.map((ex) => {
              if (ex.id !== exerciseLogId) return ex;
              const last = ex.sets[ex.sets.length - 1];
              return {
                ...ex,
                sets: [
                  ...ex.sets,
                  {
                    id: makeId('set'),
                    reps: last?.reps ?? 10,
                    weightKg: last?.weightKg ?? 0,
                    completed: false,
                  },
                ],
              };
            }),
          },
        });
      },

      updateSetValue: (exerciseLogId, setId, patch) => {
        const active = get().activeWorkout;
        if (!active) return;
        set({
          activeWorkout: {
            ...active,
            exercises: active.exercises.map((ex) => {
              if (ex.id !== exerciseLogId) return ex;
              return {
                ...ex,
                sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
              };
            }),
          },
        });
      },

      toggleSetCompleted: (exerciseLogId, setId) => {
        const active = get().activeWorkout;
        if (!active) return;
        const existingPRs = get().getPersonalRecords();
        let nextRestEndsAt = active.restEndsAt;

        const nextExercises = active.exercises.map((ex) => {
          if (ex.id !== exerciseLogId) return ex;
          const prevPR = existingPRs.find((p) => p.exerciseId === ex.exerciseId);
          const def = getExerciseById(ex.exerciseId);
          const restSec = def?.defaultRestSec ?? 60;

          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              const becomingCompleted = !s.completed;
              if (becomingCompleted) {
                nextRestEndsAt = Date.now() + restSec * 1000;
              }
              const candidateOneRm = estimateOneRepMax(s.weightKg, s.reps);
              const isPR =
                becomingCompleted &&
                s.weightKg > 0 &&
                candidateOneRm > (prevPR?.bestOneRm ?? 0);
              return { ...s, completed: becomingCompleted, isPR };
            }),
          };
        });

        set({
          activeWorkout: {
            ...active,
            exercises: nextExercises,
            restEndsAt: nextRestEndsAt,
          },
        });
      },

      clearRestTimer: () => {
        const active = get().activeWorkout;
        if (!active) return;
        set({ activeWorkout: { ...active, restEndsAt: null } });
      },

      discardActiveWorkout: () => set({ activeWorkout: null }),

      finishActiveWorkout: () => {
        const active = get().activeWorkout;
        if (!active) return null;
        const endedAt = new Date().toISOString();
        const durationSec = Math.max(
          60,
          Math.round((new Date(endedAt).getTime() - new Date(active.startedAt).getTime()) / 1000)
        );
        const { totalVolumeKg, totalSets } = calculateWorkoutVolume(active.exercises);
        const estimatedCalories = Math.max(25, Math.round((durationSec / 60) * 6.5));

        const session: WorkoutSession = {
          id: makeId('wrk'),
          title: active.title,
          startedAt: active.startedAt,
          endedAt,
          durationSec,
          totalVolumeKg,
          totalSets,
          estimatedCalories,
          exercises: active.exercises,
        };

        const today = getDateKey();
        const currentDaily = ensureDaily(get().dailySummaries, today);
        const nextDaily: DailySummary = {
          ...currentDaily,
          activeMinutes: currentDaily.activeMinutes + Math.round(durationSec / 60),
          caloriesBurned: currentDaily.caloriesBurned + estimatedCalories,
          updatedAt: endedAt,
        };

        set((s) => ({
          activeWorkout: null,
          workouts: [session, ...s.workouts],
          dailySummaries: { ...s.dailySummaries, [today]: nextDaily },
        }));

        const p = get().profile;
        void syncWorkoutSession(p?.uid, p?.isGuest, session);
        void syncDailySummary(p?.uid, p?.isGuest, nextDaily);
        return session;
      },

      saveGpsSession: (input) => {
        const endedAt = new Date().toISOString();
        const weight = get().profile?.currentWeightKg ?? 70;
        const avgPaceSecPerKm = calculatePaceSecPerKm(input.distanceMeters, input.durationSec);
        const caloriesBurned = estimateGpsCalories(input.activityType, input.durationSec, weight);
        const session: GpsSession = {
          id: makeId('gps'),
          activityType: input.activityType,
          startedAt: input.startedAt,
          endedAt,
          durationSec: input.durationSec,
          distanceMeters: input.distanceMeters,
          avgPaceSecPerKm,
          caloriesBurned,
          route: input.route,
        };

        const today = getDateKey();
        const currentDaily = ensureDaily(get().dailySummaries, today);
        const estimatedSteps =
          input.activityType === 'cycle' ? 0 : Math.round(input.distanceMeters / 0.76);

        const nextDaily: DailySummary = {
          ...currentDaily,
          steps: currentDaily.steps + estimatedSteps,
          activeMinutes: currentDaily.activeMinutes + Math.max(1, Math.round(input.durationSec / 60)),
          caloriesBurned: currentDaily.caloriesBurned + caloriesBurned,
          updatedAt: endedAt,
        };

        set((s) => ({
          gpsSessions: [session, ...s.gpsSessions],
          dailySummaries: { ...s.dailySummaries, [today]: nextDaily },
        }));

        const p = get().profile;
        void syncGpsSession(p?.uid, p?.isGuest, session);
        void syncDailySummary(p?.uid, p?.isGuest, nextDaily);
        return session;
      },

      logFood: (food, mealType, servings, date = getDateKey()) => {
        const entry: FoodLogEntry = {
          id: makeId('flog'),
          date,
          mealType,
          foodId: food.id,
          nameEn: food.nameEn,
          nameBn: food.nameBn,
          servings,
          calories: Math.round(food.calories * servings),
          proteinG: Number((food.proteinG * servings).toFixed(1)),
          carbsG: Number((food.carbsG * servings).toFixed(1)),
          fatG: Number((food.fatG * servings).toFixed(1)),
          loggedAt: new Date().toISOString(),
        };
        set((s) => ({ foodLogs: [entry, ...s.foodLogs] }));
        const p = get().profile;
        void syncFoodLog(p?.uid, p?.isGuest, entry);
      },

      deleteFoodLog: (logId) => {
        set((s) => ({ foodLogs: s.foodLogs.filter((f) => f.id !== logId) }));
        const p = get().profile;
        void deleteRemoteFoodLog(p?.uid, p?.isGuest, logId);
      },

      addCustomFood: (food) => {
        const item: FoodItem = {
          ...food,
          id: makeId('cfood'),
          category: 'custom',
          isCustom: true,
        };
        set((s) => ({ customFoods: [item, ...s.customFoods] }));
        const p = get().profile;
        void syncCustomFood(p?.uid, p?.isGuest, item);
        return item;
      },

      logWeight: (weightKg, note) => {
        const profile = get().profile;
        const heightCm = profile?.heightCm ?? 170;
        const date = getDateKey();
        const entry: WeightLogEntry = {
          id: makeId('wt'),
          date,
          weightKg: Number(weightKg.toFixed(1)),
          bmi: calculateBmi(weightKg, heightCm),
          note,
        };

        const nextLogs = [...get().weightLogs.filter((w) => w.date !== date), entry].sort((a, b) =>
          a.date.localeCompare(b.date)
        );
        const nextProfile = profile
          ? { ...profile, currentWeightKg: entry.weightKg, updatedAt: new Date().toISOString() }
          : null;

        set({
          weightLogs: nextLogs,
          profile: nextProfile,
        });

        void syncWeightLog(profile?.uid, profile?.isGuest, entry);
        if (nextProfile) void syncUserProfile(nextProfile);
      },

      getPersonalRecords: () => {
        const map = new Map<
          string,
          { exerciseId: string; nameEn: string; nameBn: string; maxWeightKg: number; bestOneRm: number }
        >();
        for (const workout of get().workouts) {
          for (const ex of workout.exercises) {
            for (const s of ex.sets) {
              if (!s.completed || s.weightKg <= 0) continue;
              const oneRm = estimateOneRepMax(s.weightKg, s.reps);
              const existing = map.get(ex.exerciseId);
              if (!existing || oneRm > existing.bestOneRm) {
                map.set(ex.exerciseId, {
                  exerciseId: ex.exerciseId,
                  nameEn: ex.nameEn,
                  nameBn: ex.nameBn,
                  maxWeightKg: Math.max(existing?.maxWeightKg ?? 0, s.weightKg),
                  bestOneRm: oneRm,
                });
              }
            }
          }
        }
        return Array.from(map.values()).sort((a, b) => b.bestOneRm - a.bestOneRm);
      },

      getCurrentStreak: () => {
        const summaries = get().dailySummaries;
        const workouts = get().workouts;
        const gps = get().gpsSessions;
        const activeDates = new Set<string>();

        Object.values(summaries).forEach((d) => {
          if (d.steps >= 1000 || d.waterMl >= 500 || d.activeMinutes >= 10) {
            activeDates.add(d.date);
          }
        });
        workouts.forEach((w) => activeDates.add(getDateKey(new Date(w.startedAt))));
        gps.forEach((g) => activeDates.add(getDateKey(new Date(g.startedAt))));

        let streak = 0;
        const cursor = new Date();
        while (streak < 365) {
          const key = getDateKey(cursor);
          if (activeDates.has(key)) {
            streak += 1;
            cursor.setDate(cursor.getDate() - 1);
          } else {
            break;
          }
        }
        return streak;
      },

      addTask: (input) => {
        const now = new Date().toISOString();
        const task: FitnessTask = {
          id: makeId('tsk'),
          title: input.title.trim(),
          notes: input.notes?.trim() || undefined,
          category: input.category,
          priority: input.priority,
          dueTime: input.dueTime?.trim() || undefined,
          recurringDaily: input.recurringDaily,
          completedDates: [],
          completed: false,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        const p = get().profile;
        void syncTask(p?.uid, p?.isGuest, task);
        return task;
      },

      toggleTask: (taskId, date = getDateKey()) => {
        const now = new Date().toISOString();
        let updatedTask: FitnessTask | null = null;
        set((s) => ({
          tasks: s.tasks.map((task) => {
            if (task.id !== taskId) return task;
            if (task.recurringDaily) {
              const exists = task.completedDates.includes(date);
              const nextDates = exists
                ? task.completedDates.filter((d) => d !== date)
                : [...task.completedDates, date];
              updatedTask = {
                ...task,
                completedDates: nextDates,
                completed: !exists,
                updatedAt: now,
              };
              return updatedTask;
            }
            updatedTask = {
              ...task,
              completed: !task.completed,
              updatedAt: now,
            };
            return updatedTask;
          }),
        }));
        if (updatedTask) {
          const p = get().profile;
          void syncTask(p?.uid, p?.isGuest, updatedTask);
        }
      },

      deleteTask: (taskId) => {
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== taskId) }));
        const p = get().profile;
        void deleteRemoteTask(p?.uid, p?.isGuest, taskId);
      },
    }),
    {
      name: 'zdotsfit-fitness-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        profile: s.profile,
        dailySummaries: s.dailySummaries,
        workouts: s.workouts,
        activeWorkout: s.activeWorkout,
        gpsSessions: s.gpsSessions,
        foodLogs: s.foodLogs,
        customFoods: s.customFoods,
        weightLogs: s.weightLogs,
        tasks: s.tasks,
      }),
      onRehydrateStorage: () => () => {
        useFitnessStore.getState().setHydrated(true);
      },
    }
  )
);
