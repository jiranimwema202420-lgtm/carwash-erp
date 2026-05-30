import * as admin from "firebase-admin";

// Guard: Enforce strict separation. Raise errors if this file is bundled or imported into browser views.
if (typeof window !== "undefined") {
  throw new Error("CRITICAL: Firebase Admin SDK can only be imported in server-side Next.js environments.");
}

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

// Check if credentials exist for the admin SDK
const isAdminConfigured = !!(projectId && clientEmail && privateKey);

let adminApp: admin.app.App | null = null;
let adminDb: admin.firestore.Firestore | null = null;
let adminAuth: admin.auth.Auth | null = null;

if (isAdminConfigured) {
  try {
    if (admin.apps.length === 0) {
      adminApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          // Format private key correctly to escape raw newlines
          privateKey: privateKey.replace(/\\n/g, "\n"),
        }),
      });
    } else {
      adminApp = admin.app();
    }
    
    adminDb = admin.firestore();
    adminAuth = admin.auth();
  } catch (error) {
    console.error("Failed to initialize Firebase Admin SDK:", error);
  }
} else {
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "AutoGlow Services admin SDK is running in Sandbox Mode. Configure FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY for server operations."
    );
  }
}

// Export singleton server instances
export { adminApp, adminDb, adminAuth, isAdminConfigured };
export default adminApp;
