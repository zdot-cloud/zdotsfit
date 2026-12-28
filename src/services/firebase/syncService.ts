import { doc, setDoc, deleteDoc, collection, getDocs, getDoc } from 'firebase/firestore';
import { firebaseDb, isFirebaseConfigured } from '@/services/firebase/config';
import type {
  DailySummary,
  FitnessTask,
  FoodItem,
  FoodLogEntry,
  GpsSession,
  UserProfile,
  WeightLogEntry,
  WorkoutSession,
} from '@/types/fitness';

function canSync(uid?: string, isGuest?: boolean): uid is string {
  return Boolean(isFirebaseConfigured && firebaseDb && uid && !isGuest);
}

export async function syncUserProfile(profile: UserProfile): Promise<void> {
  if (!canSync(profile.uid, profile.isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', profile.uid), profile, { merge: true });
  } catch {
    // Offline-first: local AsyncStorage remains source of truth until connection returns
  }
}

export async function syncDailySummary(
  uid: string | undefined,
  isGuest: boolean | undefined,
  summary: DailySummary
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'dailySummaries', summary.date), summary, {
      merge: true,
    });
  } catch {
    // Silent offline queue fallback
  }
}

export async function syncWorkoutSession(
  uid: string | undefined,
  isGuest: boolean | undefined,
  workout: WorkoutSession
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'workouts', workout.id), workout);
  } catch {
    // Silent offline fallback
  }
}

export async function syncGpsSession(
  uid: string | undefined,
  isGuest: boolean | undefined,
  session: GpsSession
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'gpsSessions', session.id), session);
  } catch {
    // Silent offline fallback
  }
}

export async function syncFoodLog(
  uid: string | undefined,
  isGuest: boolean | undefined,
  entry: FoodLogEntry
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'foodLogs', entry.id), entry);
  } catch {
    // Silent offline fallback
  }
}

export async function deleteRemoteFoodLog(
  uid: string | undefined,
  isGuest: boolean | undefined,
  entryId: string
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await deleteDoc(doc(firebaseDb, 'users', uid, 'foodLogs', entryId));
  } catch {
    // Silent offline fallback
  }
}

export async function syncCustomFood(
  uid: string | undefined,
  isGuest: boolean | undefined,
  food: FoodItem
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'customFoods', food.id), food);
  } catch {
    // Silent offline fallback
  }
}

export async function syncWeightLog(
  uid: string | undefined,
  isGuest: boolean | undefined,
  entry: WeightLogEntry
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'weightLogs', entry.id), entry);
  } catch {
    // Silent offline fallback
  }
}

export async function syncTask(
  uid: string | undefined,
  isGuest: boolean | undefined,
  task: FitnessTask
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await setDoc(doc(firebaseDb, 'users', uid, 'tasks', task.id), task, { merge: true });
  } catch {
    // Silent offline fallback
  }
}

export async function deleteRemoteTask(
  uid: string | undefined,
  isGuest: boolean | undefined,
  taskId: string
): Promise<void> {
  if (!canSync(uid, isGuest) || !firebaseDb) return;
  try {
    await deleteDoc(doc(firebaseDb, 'users', uid, 'tasks', taskId));
  } catch {
    // Silent offline fallback
  }
}

export async function pullUserCloudSnapshot(uid: string): Promise<{
  profile: UserProfile | null;
  dailySummaries: Record<string, DailySummary>;
  workouts: WorkoutSession[];
  gpsSessions: GpsSession[];
  foodLogs: FoodLogEntry[];
  weightLogs: WeightLogEntry[];
  customFoods: FoodItem[];
  tasks: FitnessTask[];
} | null> {
  if (!isFirebaseConfigured || !firebaseDb) return null;
  try {
    const [
      profileSnap,
      dailySnap,
      workoutSnap,
      gpsSnap,
      foodSnap,
      weightSnap,
      customFoodSnap,
      tasksSnap,
    ] = await Promise.all([
      getDoc(doc(firebaseDb, 'users', uid)),
      getDocs(collection(firebaseDb, 'users', uid, 'dailySummaries')),
      getDocs(collection(firebaseDb, 'users', uid, 'workouts')),
      getDocs(collection(firebaseDb, 'users', uid, 'gpsSessions')),
      getDocs(collection(firebaseDb, 'users', uid, 'foodLogs')),
      getDocs(collection(firebaseDb, 'users', uid, 'weightLogs')),
      getDocs(collection(firebaseDb, 'users', uid, 'customFoods')),
      getDocs(collection(firebaseDb, 'users', uid, 'tasks')),
    ]);

    const dailySummaries: Record<string, DailySummary> = {};
    dailySnap.forEach((d) => {
      const data = d.data() as DailySummary;
      dailySummaries[data.date || d.id] = data;
    });

    return {
      profile: profileSnap.exists() ? (profileSnap.data() as UserProfile) : null,
      dailySummaries,
      workouts: workoutSnap.docs
        .map((d) => d.data() as WorkoutSession)
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
      gpsSessions: gpsSnap.docs
        .map((d) => d.data() as GpsSession)
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
      foodLogs: foodSnap.docs
        .map((d) => d.data() as FoodLogEntry)
        .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt)),
      weightLogs: weightSnap.docs
        .map((d) => d.data() as WeightLogEntry)
        .sort((a, b) => a.date.localeCompare(b.date)),
      customFoods: customFoodSnap.docs.map((d) => d.data() as FoodItem),
      tasks: tasksSnap.docs
        .map((d) => d.data() as FitnessTask)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  } catch {
    return null;
  }
}
