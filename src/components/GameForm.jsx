import { useState } from "react";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { api } from "../lib/api";
import { PLATFORMS, SPECS } from "../lib/games";
import Field from "./Field";
import GameCover from "./GameCover";

const GameForm = ({ game, onSaved }) => {
  const [image, setImage] = useState(game?.image || "");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const texts = ["name", "company", "category", "short_description", "image"];
    const body = {
      ...Object.fromEntries(texts.map((key) => [key, form.get(key)])),
      price: Number(form.get("price")),
      rating: Number(form.get("rating")),
      discountPercent: Number(form.get("discountPercent")) || 0,
      platforms: form.getAll("platforms"),
      requirements: Object.fromEntries(SPECS.map(([key]) => [key, form.get(key)])),
    };
    setBusy(true);
    try {
      await api(game ? `/shop/${game._id}` : "/games", { method: game ? "PUT" : "POST", signedIn: true, body });
      toast.success(game ? "Changes saved" : `${body.name} is in the store`);
      onSaved();
    } catch (error) {
      toast.error(error.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-[9rem_1fr]">
        <GameCover src={image} name={image ? "Image did not load" : "Cover preview"} className="aspect-[3/4] w-36 rounded-lg" />
        <div className="space-y-4">
          <Field label="Name" name="name" defaultValue={game?.name} required />
          <Field label="Studio or publisher" name="company" defaultValue={game?.company} required />
          <Field label="Cover image link" name="image" type="url" value={image} onChange={(event) => setImage(event.target.value)} required />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Price ($)" name="price" type="number" min="0" step="0.01" defaultValue={game?.price} hint="0 makes it free" required />
        <Field label="Discount (%)" name="discountPercent" type="number" min="0" max="95" defaultValue={game?.discountPercent || 0} hint="Above 0 puts it on the deals page" />
        <Field label="Rating (1 to 5)" name="rating" type="number" min="1" max="5" step="0.1" defaultValue={game?.rating} required />
      </div>
      <Field label="Genres" name="category" defaultValue={game?.category} placeholder="RPG, Open World" hint="Separate with commas" required />
      <Field as="textarea" label="Description" name="short_description" rows={3} defaultValue={game?.short_description} required />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Platforms</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {PLATFORMS.map((platform) => (
            <label key={platform} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="platforms"
                value={platform}
                defaultChecked={game?.platforms.includes(platform)}
                className="checkbox-primary checkbox checkbox-sm rounded"
              />
              {platform}
            </label>
          ))}
        </div>
      </fieldset>
      <details>
        <summary className="cursor-pointer text-sm font-medium">Minimum PC requirements (optional)</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {SPECS.map(([key, label]) => (
            <Field key={key} label={label} name={key} defaultValue={game?.requirements?.[key]} />
          ))}
        </div>
      </details>
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "Saving…" : game ? "Save changes" : "Add game"}
      </button>
    </form>
  );
};

GameForm.propTypes = { game: PropTypes.object, onSaved: PropTypes.func.isRequired };

export default GameForm;
