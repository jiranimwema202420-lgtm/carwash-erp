import { 
  ref, 
  uploadBytes, 
  uploadString, 
  getDownloadURL,
  uploadBytesResumable
} from "firebase/storage";
import { storage, isFirebaseConfigured } from "./client";

/**
 * Uploads a standard File object to Firebase Storage
 * Resolves with the public download URL of the uploaded asset.
 */
export async function uploadFileToStorage(
  storagePath: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    console.log(`[Storage Sandbox] Uploading file to "${storagePath}":`, file.name);
    // Simulate upload delay and progress updates
    if (onProgress) {
      onProgress(25);
      await new Promise((resolve) => setTimeout(resolve, 300));
      onProgress(75);
      await new Promise((resolve) => setTimeout(resolve, 300));
      onProgress(100);
    }
    
    // Return custom placeholder matching type
    return `https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=600&auto=format&fit=crop&q=60`;
  }

  const storageRef = ref(storage, storagePath);

  if (onProgress) {
    // If progress listener is supplied, use resumable upload task
    const uploadTask = uploadBytesResumable(storageRef, file);
    
    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(progress);
        },
        (error) => {
          console.error("Storage upload failed:", error);
          reject(error);
        },
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadUrl);
        }
      );
    });
  }

  // Standard direct upload bytes
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

/**
 * Uploads a base64 encoded string to Firebase Storage
 * Resolves with the public download URL of the uploaded asset.
 */
export async function uploadBase64ToStorage(
  storagePath: string,
  base64Data: string, // format: data:image/png;base64,iVBORw0KGgo...
  contentType: string
): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    console.log(`[Storage Sandbox] Uploading base64 string to "${storagePath}" of type: ${contentType}`);
    return `https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600&auto=format&fit=crop&q=60`;
  }

  const storageRef = ref(storage, storagePath);

  // Extract raw base64 string if format includes header
  const rawBase64 = base64Data.includes("base64,")
    ? base64Data.split("base64,")[1]
    : base64Data;

  const snapshot = await uploadString(storageRef, rawBase64, "base64", {
    contentType,
  });

  return getDownloadURL(snapshot.ref);
}
