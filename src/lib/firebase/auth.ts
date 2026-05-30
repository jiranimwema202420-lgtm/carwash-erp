import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  User as FirebaseUser
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "./client";
import { setDocById, getDocById } from "./firestore";
import { User, UserRole } from "@/types/models";

export type AuthUser = FirebaseUser | {
  uid: string;
  email: string | null;
  displayName: string | null;
  role?: UserRole;
};

// In-Memory Simulated Auth State (for Sandbox Mode)
let sandboxCurrentUser: {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
} | null = null;

const sandboxListeners: Array<(user: AuthUser | null) => void> = [];

function triggerSandboxListeners() {
  sandboxListeners.forEach((listener) => listener(sandboxCurrentUser));
}

/**
 * Type-Safe Helper to register new customer accounts.
 * Also initializes their profile document under the Firestore "/users" collection.
 */
export async function registerCustomer(
  email: string,
  password: string,
  displayName: string,
  phoneNumber?: string
): Promise<User> {
  if (!isFirebaseConfigured || !auth) {
    console.log(`[Auth Sandbox] Registering customer:`, { email, displayName, phoneNumber });
    
    // Simulate register
    const newUid = `sandbox-user-${Math.random().toString(36).substr(2, 6)}`;
    const userProfile: User = {
      id: newUid,
      email,
      displayName,
      role: "customer",
      phoneNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Write profile in firestore helper (which handles sandbox implicitly!)
    await setDocById("users", newUid, userProfile);
    
    // Set sandbox session
    sandboxCurrentUser = { uid: newUid, email, displayName, role: "customer" };
    triggerSandboxListeners();
    return userProfile;
  }

  // Live Firebase Authentication
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const liveUser = userCredential.user;

  // Set Display Name in Auth session
  await updateProfile(liveUser, { displayName });

  const userProfile: User = {
    id: liveUser.uid,
    email: liveUser.email || email,
    displayName,
    role: "customer",
    phoneNumber,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Write profile doc to Firestore
  await setDocById("users", liveUser.uid, userProfile);
  return userProfile;
}

/**
 * Type-Safe Helper to sign in email/password accounts
 */
export async function loginUser(email: string, password: string): Promise<AuthUser> {
  if (!isFirebaseConfigured || !auth) {
    console.log(`[Auth Sandbox] Logging in user:`, email);
    
    // Sandbox auto-accounts based on email inputs:
    let role: UserRole = "customer";
    let displayName = "John Cooper";
    
    if (email.includes("admin")) {
      role = "admin";
      displayName = "Executive Admin";
    } else if (email.includes("superadmin")) {
      role = "super_admin";
      displayName = "Super Administrator";
    } else if (email.includes("staff")) {
      role = "staff";
      displayName = "Detailing Lead";
    }

    const sandboxUid = `sandbox-${role}-123`;
    sandboxCurrentUser = { uid: sandboxUid, email, displayName, role };
    triggerSandboxListeners();
    
    return sandboxCurrentUser;
  }

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Type-Safe Helper for Google Sign-In popups
 * Reactively syncs profiles to Firestore (/users) under default role 'customer'
 */
export async function loginWithGoogle(): Promise<AuthUser> {
  if (!isFirebaseConfigured || !auth) {
    console.log(`[Auth Sandbox] Logging in with Google`);
    const sandboxUid = `sandbox-google-${Math.random().toString(36).substr(2, 6)}`;
    sandboxCurrentUser = { 
      uid: sandboxUid, 
      email: "google-guest@autoglow.co.ke", 
      displayName: "Google Guest", 
      role: "customer" 
    };
    triggerSandboxListeners();
    return sandboxCurrentUser;
  }

  const provider = new GoogleAuthProvider();
  const userCredential = await signInWithPopup(auth, provider);
  const liveUser = userCredential.user;

  // Sync profile document inside Firestore if it doesn't already exist
  const existingProfile = await getDocById<User>("users", liveUser.uid);
  if (!existingProfile) {
    const userProfile: User = {
      id: liveUser.uid,
      email: liveUser.email || "",
      displayName: liveUser.displayName || "Google User",
      role: "customer",
      phoneNumber: liveUser.phoneNumber || undefined,
      photoURL: liveUser.photoURL || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await setDocById("users", liveUser.uid, userProfile);
  }

  return liveUser;
}

/**
 * Helper to trigger standard password reset email links
 */
export async function resetPassword(email: string): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    console.log(`[Auth Sandbox] Triggered password reset email link for: ${email}`);
    return;
  }
  await sendPasswordResetEmail(auth, email);
}

/**
 * Helper to terminate active user session
 */
export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    console.log(`[Auth Sandbox] Logging out active session`);
    sandboxCurrentUser = null;
    triggerSandboxListeners();
    return;
  }

  await signOut(auth);
}

/**
 * Real-time Authentication observer subscription.
 * Cleanly maps active sessions across client components.
 */
export function subscribeToAuthChanges(callback: (user: AuthUser | null) => void): () => void {
  if (!isFirebaseConfigured || !auth) {
    console.log(`[Auth Sandbox] Subscribing to session changes`);
    sandboxListeners.push(callback);
    // Instantly fire the current sandbox state
    callback(sandboxCurrentUser);
    
    // Return cleanup unsubscribe callback
    return () => {
      const idx = sandboxListeners.indexOf(callback);
      if (idx > -1) sandboxListeners.splice(idx, 1);
    };
  }

  return onAuthStateChanged(auth, callback);
}
