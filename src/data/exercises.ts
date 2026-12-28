import type { ExerciseDefinition, WorkoutTemplate } from '@/types/fitness';

export const EXERCISE_LIBRARY: ExerciseDefinition[] = [
  // Chest
  { id: 'ex_pushup', nameEn: 'Push-Up', nameBn: 'পুশ-আপ', muscleGroup: 'chest', equipment: 'bodyweight', defaultRestSec: 60, caloriesPerMin: 7 },
  { id: 'ex_bench_press', nameEn: 'Barbell Bench Press', nameBn: 'বারবেল বেঞ্চ প্রেস', muscleGroup: 'chest', equipment: 'barbell', defaultRestSec: 90, caloriesPerMin: 6 },
  { id: 'ex_incline_db', nameEn: 'Incline Dumbbell Press', nameBn: 'ইনক্লাইন ডাম্বেল প্রেস', muscleGroup: 'chest', equipment: 'dumbbell', defaultRestSec: 90, caloriesPerMin: 6 },
  { id: 'ex_cable_fly', nameEn: 'Cable Chest Fly', nameBn: 'কেবল চেস্ট ফ্লাই', muscleGroup: 'chest', equipment: 'cable', defaultRestSec: 60, caloriesPerMin: 5 },
  { id: 'ex_chest_dip', nameEn: 'Chest Dips', nameBn: 'চেস্ট ডিপস', muscleGroup: 'chest', equipment: 'bodyweight', defaultRestSec: 75, caloriesPerMin: 7 },

  // Back
  { id: 'ex_pullup', nameEn: 'Pull-Up', nameBn: 'পুল-আপ', muscleGroup: 'back', equipment: 'bodyweight', defaultRestSec: 90, caloriesPerMin: 7 },
  { id: 'ex_lat_pulldown', nameEn: 'Lat Pulldown', nameBn: 'ল্যাট পুলডাউন', muscleGroup: 'back', equipment: 'cable', defaultRestSec: 75, caloriesPerMin: 5.5 },
  { id: 'ex_barbell_row', nameEn: 'Bent-Over Barbell Row', nameBn: 'বারবেল রো', muscleGroup: 'back', equipment: 'barbell', defaultRestSec: 90, caloriesPerMin: 6.5 },
  { id: 'ex_db_row', nameEn: 'Single-Arm Dumbbell Row', nameBn: 'ডাম্বেল রো', muscleGroup: 'back', equipment: 'dumbbell', defaultRestSec: 60, caloriesPerMin: 6 },
  { id: 'ex_seated_row', nameEn: 'Seated Cable Row', nameBn: 'সিটেড কেবল রো', muscleGroup: 'back', equipment: 'cable', defaultRestSec: 75, caloriesPerMin: 5.5 },

  // Legs
  { id: 'ex_squat', nameEn: 'Barbell Back Squat', nameBn: 'বারবেল স্কোয়াট', muscleGroup: 'legs', equipment: 'barbell', defaultRestSec: 120, caloriesPerMin: 8 },
  { id: 'ex_goblet_squat', nameEn: 'Goblet Squat', nameBn: 'গবলেট স্কোয়াট', muscleGroup: 'legs', equipment: 'dumbbell', defaultRestSec: 75, caloriesPerMin: 7 },
  { id: 'ex_rdl', nameEn: 'Romanian Deadlift', nameBn: 'রোমানিয়ান ডেডলিফট', muscleGroup: 'legs', equipment: 'barbell', defaultRestSec: 105, caloriesPerMin: 7.5 },
  { id: 'ex_lunge', nameEn: 'Walking Lunges', nameBn: 'ওয়াকিং লাঞ্জেস', muscleGroup: 'legs', equipment: 'bodyweight', defaultRestSec: 60, caloriesPerMin: 7 },
  { id: 'ex_leg_press', nameEn: 'Leg Press', nameBn: 'লেগ প্রেস', muscleGroup: 'legs', equipment: 'machine', defaultRestSec: 90, caloriesPerMin: 6.5 },
  { id: 'ex_calf_raise', nameEn: 'Standing Calf Raise', nameBn: 'কাফ রেইজ', muscleGroup: 'legs', equipment: 'bodyweight', defaultRestSec: 45, caloriesPerMin: 4.5 },

  // Shoulders
  { id: 'ex_ohp', nameEn: 'Overhead Shoulder Press', nameBn: 'ওভারহেড শোল্ডার প্রেস', muscleGroup: 'shoulders', equipment: 'barbell', defaultRestSec: 90, caloriesPerMin: 6 },
  { id: 'ex_lateral_raise', nameEn: 'Dumbbell Lateral Raise', nameBn: 'ল্যাটারাল রেইজ', muscleGroup: 'shoulders', equipment: 'dumbbell', defaultRestSec: 60, caloriesPerMin: 4.5 },
  { id: 'ex_face_pull', nameEn: 'Cable Face Pull', nameBn: 'কেবল ফেস পুল', muscleGroup: 'shoulders', equipment: 'cable', defaultRestSec: 60, caloriesPerMin: 4.5 },
  { id: 'ex_arnold_press', nameEn: 'Arnold Press', nameBn: 'আর্নল্ড প্রেস', muscleGroup: 'shoulders', equipment: 'dumbbell', defaultRestSec: 75, caloriesPerMin: 5.5 },

  // Arms
  { id: 'ex_bicep_curl', nameEn: 'Dumbbell Bicep Curl', nameBn: 'বাইসেপ কার্ল', muscleGroup: 'arms', equipment: 'dumbbell', defaultRestSec: 60, caloriesPerMin: 4.5 },
  { id: 'ex_hammer_curl', nameEn: 'Hammer Curl', nameBn: 'হ্যামার কার্ল', muscleGroup: 'arms', equipment: 'dumbbell', defaultRestSec: 60, caloriesPerMin: 4.5 },
  { id: 'ex_tricep_pushdown', nameEn: 'Tricep Rope Pushdown', nameBn: 'ট্রাইসেপ পুশডাউন', muscleGroup: 'arms', equipment: 'cable', defaultRestSec: 60, caloriesPerMin: 4.5 },
  { id: 'ex_skullcrusher', nameEn: 'EZ-Bar Skullcrusher', nameBn: 'স্কালক্রাশার', muscleGroup: 'arms', equipment: 'barbell', defaultRestSec: 75, caloriesPerMin: 5 },

  // Core
  { id: 'ex_plank', nameEn: 'Forearm Plank (sec)', nameBn: 'প্ল্যাঙ্ক (সেকেন্ড)', muscleGroup: 'core', equipment: 'bodyweight', defaultRestSec: 45, caloriesPerMin: 5 },
  { id: 'ex_hanging_leg', nameEn: 'Hanging Leg Raise', nameBn: 'হ্যাঙ্গিং লেগ রেইজ', muscleGroup: 'core', equipment: 'bodyweight', defaultRestSec: 60, caloriesPerMin: 6 },
  { id: 'ex_crunch', nameEn: 'Cable Crunch', nameBn: 'কেবল ক্রাঞ্চ', muscleGroup: 'core', equipment: 'cable', defaultRestSec: 45, caloriesPerMin: 5 },
  { id: 'ex_russian_twist', nameEn: 'Russian Twist', nameBn: 'রাশিয়ান টুইস্ট', muscleGroup: 'core', equipment: 'bodyweight', defaultRestSec: 45, caloriesPerMin: 5.5 },

  // Cardio
  { id: 'ex_jump_rope', nameEn: 'Jump Rope (reps)', nameBn: 'জাম্প রোপ', muscleGroup: 'cardio', equipment: 'cardio', defaultRestSec: 45, caloriesPerMin: 11 },
  { id: 'ex_burpee', nameEn: 'Burpees', nameBn: 'বার্পিজ', muscleGroup: 'cardio', equipment: 'bodyweight', defaultRestSec: 60, caloriesPerMin: 10 },
  { id: 'ex_mountain_climber', nameEn: 'Mountain Climbers', nameBn: 'মাউন্টেন ক্লাইম্বার্স', muscleGroup: 'cardio', equipment: 'bodyweight', defaultRestSec: 45, caloriesPerMin: 9 },
];

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'tpl_push',
    titleEn: 'Push Strength',
    titleBn: 'পুশ স্ট্রেংথ',
    subtitleEn: 'Chest, Shoulders & Triceps',
    subtitleBn: 'চেস্ট, শোল্ডার ও ট্রাইসেপস',
    exerciseIds: ['ex_bench_press', 'ex_incline_db', 'ex_ohp', 'ex_lateral_raise', 'ex_tricep_pushdown'],
    estimatedMin: 45,
  },
  {
    id: 'tpl_pull',
    titleEn: 'Pull Hypertrophy',
    titleBn: 'পুল ওয়ার্কআউট',
    subtitleEn: 'Back, Rear Delts & Biceps',
    subtitleBn: 'ব্যাক ও বাইসেপস',
    exerciseIds: ['ex_pullup', 'ex_barbell_row', 'ex_seated_row', 'ex_face_pull', 'ex_bicep_curl'],
    estimatedMin: 45,
  },
  {
    id: 'tpl_legs',
    titleEn: 'Lower Body Power',
    titleBn: 'লেগস ও লোয়ার বডি',
    subtitleEn: 'Quads, Hamstrings & Core',
    subtitleBn: 'লেগস ও কোর',
    exerciseIds: ['ex_squat', 'ex_rdl', 'ex_lunge', 'ex_calf_raise', 'ex_plank'],
    estimatedMin: 50,
  },
  {
    id: 'tpl_home',
    titleEn: 'Minimal Home Flow',
    titleBn: 'হোম বডিওয়েট ফ্লো',
    subtitleEn: 'No equipment · Full body',
    subtitleBn: 'কোনো যন্ত্রপাতি ছাড়াই ফুল বডি',
    exerciseIds: ['ex_pushup', 'ex_lunge', 'ex_plank', 'ex_mountain_climber', 'ex_burpee'],
    estimatedMin: 25,
  },
];

export function getExerciseById(id: string): ExerciseDefinition | undefined {
  return EXERCISE_LIBRARY.find((e) => e.id === id);
}
