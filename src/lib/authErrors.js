const MESSAGES = {
  "auth/popup-closed-by-user": "The sign-in window was closed before you finished.",
  "auth/cancelled-popup-request": "Another sign-in window is already open.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/account-exists-with-different-credential":
    "You already have an account with this email. Sign in the way you did before (Google, GitHub or password).",
  "auth/unauthorized-domain": "Sign-in is not allowed from this web address yet. Please contact the store.",
  "auth/operation-not-allowed": "This sign-in method is turned off. Please use another one.",
  "auth/network-request-failed": "No connection to the sign-in service. Check your internet and try again.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/invalid-email": "This email address is not valid.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes or reset your password.",
  "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/requires-recent-login": "Please sign in again to do this.",
};

export const authMessage = (error) =>
  MESSAGES[error?.code] || (error?.code ? `Sign-in failed (${error.code}). Please try again.` : error?.message) ||
  "Something went wrong. Please try again.";

export const passwordProblem = (password) => {
  if (password.length < 6) return "Use at least 6 characters.";
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) return "Use both uppercase and lowercase letters.";
  return null;
};
