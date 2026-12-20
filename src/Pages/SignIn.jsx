import { useRef, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { useAuth } from "../context/contexts";
import { authMessage } from "../lib/authErrors";
import { useTitle } from "../lib/hooks";
import Field from "../components/Field";
import { PageLoader } from "../components/Feedback";

const SignIn = () => {
  useTitle("Sign in");
  const { user, loading, signIn, signInWithGoogle, signInWithGithub, resetPassword } = useAuth();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const email = useRef(null);

  if (loading) return <PageLoader />;
  // Also the way out after a successful sign-in, back to the page that asked for it.
  if (user) return <Navigate to={state?.from || "/"} replace />;

  const run = async (action) => {
    setBusy(true);
    setProblem("");
    try {
      const { user: signedIn } = await action();
      toast.success(`Welcome, ${signedIn.displayName || signedIn.email}`);
    } catch (error) {
      setProblem(authMessage(error));
      setBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    run(() => signIn(form.get("email").trim(), form.get("password")));
  };

  const forgot = async () => {
    if (!email.current.value || !email.current.checkValidity()) {
      setProblem("Enter your email first, then press Forgot password again.");
      email.current.focus();
      return;
    }
    try {
      await resetPassword(email.current.value.trim());
      setProblem("");
      toast.success("If this email has an account, a reset link is on its way");
    } catch (error) {
      setProblem(authMessage(error));
    }
  };

  return (
    <div className="page max-w-md">
      <h1 className="page-title mb-6">Sign in</h1>
      <div className="panel space-y-5 p-6">
        {problem && (
          <p className="rounded-lg bg-error/15 px-4 py-3 text-sm text-error" role="alert">
            {problem}
          </p>
        )}
        <form onSubmit={submit} className="space-y-4">
          <Field ref={email} label="Email" name="email" type="email" autoComplete="email" required />
          <Field label="Password" name="password" type="password" autoComplete="current-password" required />
          <button type="button" className="link text-sm text-primary" onClick={forgot}>
            Forgot password?
          </button>
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy && <span className="loading loading-spinner loading-sm" />}
            Sign in
          </button>
        </form>
        <div className="divider text-sm">or</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button className="btn btn-neutral" disabled={busy} onClick={() => run(signInWithGoogle)}>
            <FaGoogle /> Google
          </button>
          <button className="btn btn-neutral" disabled={busy} onClick={() => run(signInWithGithub)}>
            <FaGithub /> GitHub
          </button>
        </div>
        <p className="text-sm">
          New here?{" "}
          <Link to="/sign_up" state={state} className="link text-primary">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignIn;
