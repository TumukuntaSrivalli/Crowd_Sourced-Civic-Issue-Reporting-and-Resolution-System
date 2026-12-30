import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import db from "@/firebase/firestore";

export interface UserData {
  uid: string;
  fullName: string;
  email: string;
  role: "citizen" | "officer" | "admin";
  phone?: string;
  profileImage?: string;
}

/**
 * Save a new user to Firestore.
 * Self-registered accounts are always created with the "citizen" role.
 * Officer and admin roles must only be assigned by an administrator via the backend Admin SDK.
 */
export const createUserProfile = async (user: Omit<UserData, "role"> & { role?: "citizen" }) => {
  await setDoc(doc(db, "users", user.uid), {
    fullName: user.fullName,
    email: user.email,
    role: "citizen",
    phone: user.phone || "",
    profileImage: user.profileImage || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

/**
 * Get user profile
 */
export const getUserProfile = async (uid: string) => {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data();
  }

  return null;
};

/**
 * Update user profile (strips role so clients cannot self-escalate privileges)
 */
export const updateUserProfile = async (
  uid: string,
  data: Partial<Omit<UserData, "role">>
) => {
  const docRef = doc(db, "users", uid);
  const { role: _ignoredRole, ...safeData } = data as Partial<UserData>;

  await updateDoc(docRef, {
    ...safeData,
    updatedAt: serverTimestamp(),
  });
};