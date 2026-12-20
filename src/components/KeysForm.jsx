import { useState } from "react";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { api } from "../lib/api";
import Field from "./Field";

const KeysForm = ({ game, onSaved }) => {
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const typed = new FormData(event.target).get("keys");
    const keys = typed.split("\n").map((key) => key.trim()).filter(Boolean);
    setBusy(true);
    try {
      const { added, skipped } = await api(`/admin/keys/${game._id}`, { method: "POST", signedIn: true, body: { keys } });
      toast.success(`${added} added${skipped ? `, ${skipped} already in stock` : ""}`);
      onSaved();
    } catch (error) {
      toast.error(error.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field
        as="textarea"
        label="Activation keys"
        name="keys"
        rows={6}
        placeholder="One key per line"
        hint="Real keys from your supplier. Each one goes to one customer when you approve their order."
        required
      />
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "Adding…" : "Add to stock"}
      </button>
    </form>
  );
};

KeysForm.propTypes = { game: PropTypes.object.isRequired, onSaved: PropTypes.func.isRequired };

export default KeysForm;
