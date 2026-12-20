import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/contexts";
import { authMessage } from "../lib/authErrors";
import { useTitle } from "../lib/hooks";
import Avatar from "../components/Avatar";
import Field from "../components/Field";

const Profile = () => {
  useTitle("Profile");
  const { user, saveProfile, resendVerification } = useAuth();
  const [saving, setSaving] = useState(false);

  const save = async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    setSaving(true);
    try {
      await saveProfile({ displayName: form.get("name").trim(), photoURL: form.get("photo").trim() });
      toast.success("Profile saved");
    } catch (error) {
      toast.error(authMessage(error));
    }
    setSaving(false);
  };

  const verify = () =>
    resendVerification().then(
      () => toast.success("Check your inbox for the link, then sign in again"),
      (error) => toast.error(authMessage(error))
    );

  return (
    <div className="page max-w-lg">
      <h1 className="page-title mb-6">Profile</h1>
      <form onSubmit={save} className="panel space-y-5 p-6">
        <Avatar user={user} className="h-24 w-24 text-4xl" />
        <Field label="Name" name="name" defaultValue={user.displayName || ""} autoComplete="name" required />
        <Field label="Photo link (optional)" name="photo" type="url" defaultValue={user.photoURL || ""} placeholder="https://…" />
        <Field label="Email" value={user.email || ""} readOnly />
        {!user.emailVerified && (
          <p className="text-sm">
            Your email is not verified.{" "}
            <button type="button" className="link text-primary" onClick={verify}>
              Send the link again
            </button>
          </p>
        )}
        <button className="btn btn-primary w-full" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
