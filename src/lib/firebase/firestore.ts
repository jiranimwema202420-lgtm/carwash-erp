import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  QueryConstraint,
  where
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./client";
import { logger } from "@/lib/observability/logger";
import { trackPermissionError } from "@/lib/observability/firebaseTracker";

function handleFirestoreError(error: unknown, colName: string, operation: "read" | "write" | "delete") {
  const errorMsg = error instanceof Error ? error.message : String(error);
  const isPermission = errorMsg.toLowerCase().includes("permission-denied") || errorMsg.toLowerCase().includes("permission");
  
  if (isPermission) {
    logger.logSecurity(`Firestore ${operation} permission denied on collection "${colName}"`, { error: errorMsg });
    trackPermissionError(colName, operation);
  } else {
    logger.error("error", `Firestore ${operation} failed on collection "${colName}": ${errorMsg}`, { error: errorMsg });
  }
}

// Sandbox / Mock Local Database State (for zero-config fallback)
const mockDatabase: Record<string, Record<string, unknown>[]> = {
  organizations: [
    {
      id: "org_carwash",
      name: "SigNature Glow Auto Wash Ltd",
      tenantType: "carwash",
      subPlan: "growth",
      status: "active",
      email: "admin@sigglow.co.ke",
      phoneNumber: "254711223344",
      address: "Near Brookshine School, Kamulu, Nairobi",
      seatsLimit: 10,
      slotsLimit: 20,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "org_parking",
      name: "AutoGlow Secure Valet & Parking",
      tenantType: "parking",
      subPlan: "free",
      status: "active",
      email: "billing@autopark.co.ke",
      phoneNumber: "254755667788",
      address: "Kamulu Bypass, Business District",
      seatsLimit: 3,
      slotsLimit: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  services: [
    {
      id: "wash-1",
      tenantId: "org_carwash",
      name: "Signature Glow Wash",
      price: 1500,
      duration: "45 Mins",
      category: "wash",
      description: "Multi-stage hand wash, clean wheels, tire dressing, interior vacuum, clean windows & spray wax.",
      popular: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "wash-2",
      tenantId: "org_carwash",
      name: "AutoGlow Platinum Detail",
      price: 7500,
      duration: "4 Hours",
      category: "wash",
      description: "Signature wash + full interior deep restoration + paint decontamination & machine polish shine enhancer.",
      popular: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "parking-1",
      tenantId: "org_parking",
      name: "Daily Express Pass",
      price: 300,
      duration: "24 Hours",
      category: "parking",
      description: "Secure premium slot for one vehicle. Unlimited exit/entry within the active 24-hour cycle.",
      popular: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  parking_slots: [
    { id: "bay-A1", tenantId: "org_parking", bayNumber: "A1", status: "available", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "bay-A2", tenantId: "org_parking", bayNumber: "A2", status: "reserved", currentBookingId: "mock-book-123", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "bay-A3", tenantId: "org_parking", bayNumber: "A3", status: "available", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ],
  bookings: [],
  users: [],
  tickets: [],
  payments: [],
  reviews: [],
  notifications: []
};

/**
 * Generic Type-Safe Helper to retrieve a single document by ID
 */
export async function getDocById<T>(colName: string, docId: string): Promise<T | null> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] getDocById from "${colName}" id "${docId}"`);
    const list = mockDatabase[colName] || [];
    const item = list.find((d) => d.id === docId);
    return item ? (item as T) : null;
  }

  try {
    const docRef = doc(db, colName, docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, colName, "read");
    throw error;
  }
}

/**
 * Generic Type-Safe Helper to create or overwrite a document
 */
export async function setDocById<T extends { id: string }>(colName: string, docId: string, data: T): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] setDocById inside "${colName}" id "${docId}":`, data);
    if (!mockDatabase[colName]) mockDatabase[colName] = [];
    const list = mockDatabase[colName];
    const index = list.findIndex((item) => item.id === docId);
    if (index > -1) {
      list[index] = { ...list[index], ...(data as unknown as Record<string, unknown>), updatedAt: new Date().toISOString() };
    } else {
      list.push(data as unknown as Record<string, unknown>);
    }
    return;
  }

  try {
    const docRef = doc(db, colName, docId);
    await setDoc(docRef, data);
  } catch (error) {
    handleFirestoreError(error, colName, "write");
    throw error;
  }
}

/**
 * Generic Type-Safe Helper to auto-generate an ID and add a document
 */
export async function addDocToCol<T>(colName: string, data: Omit<T, "id"> & { id?: string }): Promise<T> {
  const generatedId = data.id || Math.random().toString(36).substr(2, 9);
  const completeData = { ...data, id: generatedId } as unknown as T;

  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] addDocToCol to "${colName}":`, completeData);
    if (!mockDatabase[colName]) mockDatabase[colName] = [];
    mockDatabase[colName].push(completeData as unknown as Record<string, unknown>);
    return completeData;
  }

  try {
    const colRef = collection(db, colName);
    const docRef = await addDoc(colRef, data);
    return { id: docRef.id, ...data } as unknown as T;
  } catch (error) {
    handleFirestoreError(error, colName, "write");
    throw error;
  }
}

/**
 * Generic Type-Safe Helper to update specific fields in a document
 */
export async function updateDocById<T>(colName: string, docId: string, data: Partial<T>): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] updateDocById in "${colName}" id "${docId}":`, data);
    const list = mockDatabase[colName] || [];
    const index = list.findIndex((item) => item.id === docId);
    if (index > -1) {
      list[index] = { ...list[index], ...(data as unknown as Record<string, unknown>), updatedAt: new Date().toISOString() };
    }
    return;
  }

  try {
    const docRef = doc(db, colName, docId);
    await updateDoc(docRef, data as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, colName, "write");
    throw error;
  }
}

/**
 * Generic Helper to delete a document by ID
 */
export async function deleteDocById(colName: string, docId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] deleteDocById from "${colName}" id "${docId}"`);
    const list = mockDatabase[colName] || [];
    const index = list.findIndex((item) => item.id === docId);
    if (index > -1) {
      list.splice(index, 1);
    }
    return;
  }

  try {
    const docRef = doc(db, colName, docId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, colName, "delete");
    throw error;
  }
}

/**
 * Helper to fetch all documents in a collection
 */
export async function getAllDocsFromCol<T>(colName: string): Promise<T[]> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] getAllDocsFromCol from "${colName}"`);
    return (mockDatabase[colName] || []) as T[];
  }

  try {
    const colRef = collection(db, colName);
    const querySnapshot = await getDocs(colRef);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as T[];
  } catch (error) {
    handleFirestoreError(error, colName, "read");
    throw error;
  }
}

/**
 * Generic Helper to query documents by specific where filtering constraints
 */
export async function queryDocsByConstraint<T>(
  colName: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] queryDocsByConstraint from "${colName}" with constraints count:`, constraints.length);
    // Simple filter simulator for standard sandbox queries (e.g. matching userId or status)
    return (mockDatabase[colName] || []) as T[];
  }

  try {
    const colRef = collection(db, colName);
    const q = query(colRef, ...constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as T[];
  } catch (error) {
    handleFirestoreError(error, colName, "read");
    throw error;
  }
}

/**
 * ============================================================================
 * MULTI-TENANT & TENANT-ISOLATED DATABASE ACCESS LAYERS
 * ============================================================================
 */

/**
 * Retrieve a single document belonging to a specific tenant
 */
export async function getTenantDoc<T>(colName: string, docId: string, tenantId: string): Promise<T | null> {
  interface TenantDocShape {
    id: string;
    tenantId?: string;
  }
  const docData = await getDocById<TenantDocShape>(colName, docId);
  if (!docData) return null;
  
  if (colName === "organizations") {
    if (docData.id === tenantId) return docData as unknown as T;
    return null;
  }
  
  if (docData.tenantId === tenantId) return docData as unknown as T;
  
  console.warn(`[Firestore Security] Intercepted cross-tenant read attempt! User tenant "${tenantId}" attempted to read doc "${docId}" in collection "${colName}" belonging to tenant "${docData.tenantId}"`);
  return null;
}

/**
 * Add a type-safe document tied to a specific tenant
 */
export async function addTenantDoc<T>(colName: string, data: Omit<T, "id" | "tenantId"> & { id?: string }, tenantId: string): Promise<T> {
  const completeData = { ...data, tenantId } as unknown as Omit<T, "id"> & { id?: string };
  return addDocToCol<T>(colName, completeData);
}

/**
 * Update specific fields in a tenant-isolated document
 */
export async function updateTenantDoc<T>(colName: string, docId: string, data: Partial<T>, tenantId: string): Promise<void> {
  const exists = await getTenantDoc<T>(colName, docId, tenantId);
  if (!exists) {
    throw new Error(`Access Denied: Document ${docId} does not exist or does not belong to organization ${tenantId}.`);
  }
  return updateDocById<T>(colName, docId, data);
}

/**
 * Securely delete a tenant-isolated document
 */
export async function deleteTenantDoc(colName: string, docId: string, tenantId: string): Promise<void> {
  const exists = await getTenantDoc<unknown>(colName, docId, tenantId);
  if (!exists) {
    throw new Error(`Access Denied: Document ${docId} does not exist or does not belong to organization ${tenantId}.`);
  }
  return deleteDocById(colName, docId);
}

/**
 * Fetch all documents in a collection belonging to a specific tenant
 */
export async function getTenantDocsFromCol<T>(colName: string, tenantId: string): Promise<T[]> {
  return queryTenantDocs<T>(colName, tenantId);
}

/**
 * Query tenant-isolated documents with custom firestore constraints
 */
export async function queryTenantDocs<T>(
  colName: string,
  tenantId: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> {
  if (!isFirebaseConfigured || !db) {
    console.log(`[Firestore Sandbox] queryTenantDocs from "${colName}" for tenant "${tenantId}"`);
    const list = (mockDatabase[colName] || []) as Record<string, unknown>[];
    const filtered = list.filter((item) => {
      if (colName === "organizations") return item.id === tenantId;
      return item.tenantId === tenantId;
    });
    return filtered as unknown as T[];
  }

  try {
    const colRef = collection(db, colName);
    const q = query(colRef, where("tenantId", "==", tenantId), ...constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as T[];
  } catch (error) {
    handleFirestoreError(error, colName, "read");
    throw error;
  }
}
