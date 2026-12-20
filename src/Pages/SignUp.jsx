import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/contexts";
import { authMessage, passwordProblem } from "../lib/authErrors";
import { useTitle } from "../lib/hooks";
import Field from "../components/Field";
import { PageLoader } from "../components/Feedback";

const SignUp = () => {
  useTitle("Create an account");
  const { user, loading, signUp } = useAuth();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (loading) return <PageLoader />;
  if (user && !busy) return <Navigate to={state?.from || "/"} replace />;

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const weak = passwordProblem(form.get("password"));
    if (weak) {
      setProblem(weak);
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      const { emailSent } = await signUp({
        name: form.get("name").trim(),
        photoURL: form.get("photo").trim(),
        email: form.get("email").trim(),
        password: form.get("password"),
      });
      toast.success(emailSent ? "Account created. Check your email to verify it." : "Account created");
    } catch (error) {
      setProblem(authMessage(error));
    }
    setBusy(false);
  };

  return (
    <div className="page max-w-md">
      <h1 className="page-title mb-6">Create an account</h1>
      <form onSubmit={submit} className="panel space-y-4 p-6">
        {problem && (
          <p className="rounded-lg bg-error/15 px-4 py-3 text-sm text-error" role="alert">
            {problem}
          </p>
        )}
        <Field label="Name" name="name" autoComplete="name" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters, with uppercase and lowercase letters."
          required
        />
        <Field label="Photo link (optional)" name="photo" type="url" placeholder="https://…" />
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy && <span className="loading loading-spinner loading-sm" />}
          Create account
        </button>
        <p className="text-sm">
          Already have an account?{" "}
          <Link to="/sign_in" state={state} className="link text-primary">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
};

export default SignUp;
