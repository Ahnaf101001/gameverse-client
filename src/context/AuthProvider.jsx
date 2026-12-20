import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  GithubAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { api } from "../lib/api";
import { AuthContext } from "./contexts";

const ADMIN_HINT = "gv_admin_uid";

// Firebase changes its user object in place, which React cannot see.
const snapshot = (user) =>
  user && {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
  };

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // "checking" | "yes" | "no" | "error". The server checks every admin request again.
  const [admin, setAdmin] = useState("no");

  const checkAdmin = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const isCurrent = () => auth.currentUser?.uid === uid;
    try {
      const { isAdmin } = await api("/admins/check", { signedIn: true });
      if (!isCurrent()) return;
      setAdmin(isAdmin ? "yes" : "no");
      if (isAdmin) localStorage.setItem(ADMIN_HINT, uid);
      else localStorage.removeItem(ADMIN_HINT);
    } catch {
      if (isCurrent()) setAdmin("error");
    }
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, (current) => {
        setUser(snapshot(current));
        setLoading(false);
        if (current) {
          // A known admin keeps the admin menu during the check, so it does not flicker.
          setAdmin(localStorage.getItem(ADMIN_HINT) === current.uid ? "yes" : "checking");
          checkAdmin();
        } else {
          setAdmin("no");
        }
      }),
    [checkAdmin]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      admin,
      isAdmin: admin === "yes",
      recheckAdmin: () => {
        setAdmin("checking");
        return checkAdmin();
      },
      signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
      signInWithGoogle: () => signInWithPopup(auth, new GoogleAuthProvider()),
      signInWithGithub: () => signInWithPopup(auth, new GithubAuthProvider()),
      signUp: async ({ name, photoURL, email, password }) => {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        // The account exists now. Trouble with these extras must not look like a failed sign-up.
        const [, mail] = await Promise.allSettled([
          updateProfile(result.user, { displayName: name, photoURL: photoURL || null }),
          sendEmailVerification(result.user),
        ]);
        setUser(snapshot(auth.currentUser));
        return { emailSent: mail.status === "fulfilled" };
      },
      saveProfile: async (profile) => {
        await updateProfile(auth.currentUser, profile);
        setUser(snapshot(auth.currentUser));
      },
      resendVerification: () => sendEmailVerification(auth.currentUser),
      resetPassword: (email) => sendPasswordResetEmail(auth, email),
      logOut: () => {
        localStorage.removeItem(ADMIN_HINT);
        return signOut(auth);
      },
    }),
    [user, loading, admin, checkAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = { children: PropTypes.node };

export default AuthProvider;
