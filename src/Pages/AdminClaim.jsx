import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/contexts";
import { api } from "../lib/api";
import { useTitle } from "../lib/hooks";
import Field from "../components/Field";
import { PageLoader } from "../components/Feedback";

const FROM_HERE = { from: "/admin_sign_up" };

const AdminClaim = () => {
  useTitle("Become an admin");
  const { user, loading, isAdmin, recheckAdmin } = useAuth();
  const [busy, setBusy] = useState(false);

  if (loading) return <PageLoader />;
  if (isAdmin) return <Navigate to="/admin_dash_board" replace />;

  const submit = async (event) => {
    event.preventDefault();
    const secret = new FormData(event.target).get("secret");
    setBusy(true);
    try {
      await api("/admins/claim", { method: "POST", signedIn: true, body: { secret } });
      toast.success("You are now an admin");
      await recheckAdmin();
    } catch (error) {
      toast.error(error.message);
    }
    setBusy(false);
  };

  return (
    <div className="page max-w-md">
      <h1 className="page-title mb-6">Become an admin</h1>
      <div className="panel space-y-5 p-6">
        {user ? (
          <form onSubmit={submit} className="space-y-4">
            <p>
              Signed in as <strong className="break-all">{user.email}</strong>
            </p>
            <Field label="Admin secret key" name="secret" type="password" autoComplete="off" hint="Set by the store owner on the server." required />
            <button className="btn btn-primary w-full" disabled={busy}>
              {busy ? "Checking…" : "Continue"}
            </button>
          </form>
        ) : (
          <>
            <p>Sign in first. Then enter the admin secret key here.</p>
            <div className="flex gap-3">
              <Link to="/sign_in" state={FROM_HERE} className="btn btn-primary flex-1">
                Sign in
              </Link>
              <Link to="/sign_up" state={FROM_HERE} className="btn btn-neutral flex-1">
                Create account
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminClaim;
