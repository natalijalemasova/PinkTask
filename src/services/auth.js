import { signInWithPopup, signOut } from "firebase/auth";
import { auth, provider } from "./firebase";

export const loginWithGoogle = async () => {
  const res = await signInWithPopup(auth, provider);
  return res.user;
};

export const logout = async () => {
  await signOut(auth);
};
