import { describe, expect, it } from 'vitest';
import {
  calculateBmi,
  calculateBmr,
  calculateDailyTargets,
  calculatePaceSecPerKm,
  calculateRouteDistanceMeters,
  calculateWorkoutVolume,
  estimateGpsCalories,
  estimateOneRepMax,
  estimateStepCalories,
  formatDuration,
  formatPace,
  getBmiCategory,
  haversineMeters,
  isTaskCompletedOnDate,
} from './fitnessMath';

describe('fitnessMath utilities', () => {
  it('calculates BMI and category accurately', () => {
    expect(calculateBmi(70, 175)).toBe(22.9);
    expect(getBmiCategory(17.5)).toBe('underweight');
    expect(getBmiCategory(22.9)).toBe('normal');
    expect(getBmiCategory(27.0)).toBe('overweight');
    expect(getBmiCategory(31.2)).toBe('obese');
  });

  it('computes Mifflin-St Jeor BMR and daily nutrition/hydration targets', () => {
    const maleBmr = calculateBmr(70, 175, 25, 'male');
    const femaleBmr = calculateBmr(60, 165, 25, 'female');
    expect(maleBmr).toBe(1674);
    expect(femaleBmr).toBe(1345);

    const lose = calculateDailyTargets({
      weightKg: 75,
      heightCm: 175,
      age: 26,
      gender: 'male',
      activityLevel: 'moderate',
      fitnessGoal: 'lose',
    });
    expect(lose.dailyCalorieGoal).toBeLessThan(lose.tdee);
    expect(lose.dailyWaterMlGoal).toBeGreaterThanOrEqual(2000);
    expect(lose.dailyStepGoal).toBe(10000);
  });

  it('calculates GPS haversine distance, filters jitter, and formats pace/duration', () => {
    const a = { latitude: 23.8103, longitude: 90.4125, timestamp: 1000 };
    const b = { latitude: 23.8108, longitude: 90.4125, timestamp: 10000 };
    const dist = haversineMeters(a, b);
    expect(dist).toBeGreaterThan(50);
    expect(dist).toBeLessThan(60);

    const routeDist = calculateRouteDistanceMeters([
      a,
      { ...a, timestamp: 2000 }, // 0m jitter ignored
      b,
    ]);
    expect(routeDist).toBe(Math.round(dist));

    const pace = calculatePaceSecPerKm(1000, 330);
    expect(pace).toBe(330);
    expect(formatPace(pace)).toBe('5:30');
    expect(formatDuration(3665)).toBe('1:01:05');
    expect(formatDuration(95)).toBe('01:35');
  });

  it('calculates workout volume, Epley 1RM, and calorie estimates', () => {
    const vol = calculateWorkoutVolume([
      {
        id: 'e1',
        exerciseId: 'ex_bench_press',
        nameEn: 'Bench',
        nameBn: 'বেঞ্চ',
        muscleGroup: 'chest',
        sets: [
          { id: 's1', reps: 10, weightKg: 60, completed: true },
          { id: 's2', reps: 8, weightKg: 70, completed: true },
          { id: 's3', reps: 8, weightKg: 70, completed: false },
        ],
      },
    ]);
    expect(vol.totalSets).toBe(2);
    expect(vol.totalVolumeKg).toBe(1160);

    expect(estimateOneRepMax(80, 10)).toBe(107);
    expect(estimateOneRepMax(100, 1)).toBe(100);
    expect(estimateStepCalories(5000, 70)).toBe(200);
    expect(estimateGpsCalories('run', 1800, 70)).toBe(343);
  });

  it('tracks recurring daily tasks vs one-off tasks correctly', () => {
    const base = {
      id: 'tsk_1',
      title: 'Morning hydration',
      category: 'hydration' as const,
      priority: 'high' as const,
      recurringDaily: true,
      completedDates: ['2026-12-28'],
      completed: true,
      createdAt: '2026-12-28T00:00:00Z',
      updatedAt: '2026-12-28T00:00:00Z',
    };
    expect(isTaskCompletedOnDate(base, '2026-12-28')).toBe(true);
    expect(isTaskCompletedOnDate(base, '2026-12-29')).toBe(false);
    expect(
      isTaskCompletedOnDate({ ...base, recurringDaily: false, completed: true }, '2026-12-29')
    ).toBe(true);
  });
});
