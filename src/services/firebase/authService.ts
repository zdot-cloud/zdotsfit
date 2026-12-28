import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '@/services/firebase/config';

export interface AuthResult {
  uid: string;
  email?: string;
  name?: string;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase is not configured. Use offline mode or add .env Firebase keys.');
  }
  const cred = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return {
    uid: cred.user.uid,
    email: cred.user.email ?? email.trim(),
    name: cred.user.displayName ?? undefined,
  };
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthResult> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase is not configured. Use offline mode or add .env Firebase keys.');
  }
  const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim() });
  }
  return {
    uid: cred.user.uid,
    email: cred.user.email ?? email.trim(),
    name: name.trim() || undefined,
  };
}

export async function signOutFirebase(): Promise<void> {
  if (!isFirebaseConfigured || !firebaseAuth) return;
  try {
    await signOut(firebaseAuth);
  } catch {
    // Ignore sign-out errors if offline
  }
}
