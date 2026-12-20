import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/contexts";
import { api } from "../lib/api";
import { useLoad, useTitle } from "../lib/hooks";
import Field from "../components/Field";
import { ErrorNote, PageLoader } from "../components/Feedback";

const loadAdmins = () => api("/admins", { signedIn: true });

const AdminPeople = () => {
  useTitle("Admins");
  const { user } = useAuth();
  const { data: admins, error, loading, reload } = useLoad(loadAdmins);
  const [busy, setBusy] = useState(false);

  if (!admins) {
    if (loading) return <PageLoader />;
    return (
      <div className="page">
        <ErrorNote text={error.message} onRetry={reload} />
      </div>
    );
  }

  const add = async (event) => {
    event.preventDefault();
    const form = event.target;
    const email = new FormData(form).get("email").trim();
    setBusy(true);
    try {
      await api("/admins/register", { method: "POST", signedIn: true, body: { email } });
      toast.success(`${email} is now an admin`);
      form.reset();
      reload();
    } catch (problem) {
      toast.error(problem.message);
    }
    setBusy(false);
  };

  const remove = async (admin) => {
    if (!window.confirm(`Remove ${admin.email} from the admins?`)) return;
    try {
      await api(`/admins/${admin._id}`, { method: "DELETE", signedIn: true });
      toast.info(`${admin.email} is no longer an admin`);
      reload();
    } catch (problem) {
      toast.error(problem.message);
    }
  };

  return (
    <div className="page max-w-3xl">
      <h1 className="page-title mb-6">Admins</h1>
      <ul className="panel mb-8 divide-y divide-white/10">
        {admins.map((admin) => (
          <li key={admin._id} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="break-all text-white">{admin.email}</p>
              {admin.createdAt && <p className="muted text-sm">Since {new Date(admin.createdAt).toLocaleDateString()}</p>}
            </div>
            {admin.email === user.email?.toLowerCase() ? (
              <span className="badge badge-neutral">You</span>
            ) : (
              <button className="btn btn-ghost btn-sm text-error" onClick={() => remove(admin)}>
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="panel space-y-4 p-5">
        <Field label="Add an admin by email" name="email" type="email" hint="They need an account with this email, and the email must be verified." required />
        <button className="btn btn-primary" disabled={busy}>
          Add admin
        </button>
      </form>
    </div>
  );
};

export default AdminPeople;
