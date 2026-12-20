import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useCatalog } from "../context/contexts";
import { api } from "../lib/api";
import { filterGames } from "../lib/games";
import { useLoad, useTitle } from "../lib/hooks";
import GameCover from "../components/GameCover";
import GameForm from "../components/GameForm";
import KeysForm from "../components/KeysForm";
import Modal from "../components/Modal";
import { DiscountBadge, Price } from "../components/GameBits";
import { Empty, ErrorNote, PageLoader } from "../components/Feedback";

const loadStock = () => api("/admin/keys", { signedIn: true });
const QUIET = { replace: true, preventScrollReset: true };

const AdminGames = () => {
  useTitle("Games and keys");
  const { games, byId, loading, error, reload } = useCatalog();
  const stock = useLoad(loadStock);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");

  const open = (change) => setParams(change, QUIET);
  const close = () => setParams({}, QUIET);
  const editing = byId.get(params.get("edit"));
  const stocking = byId.get(params.get("keys"));
  const shown = filterGames(games, { q: query, sort: "name" });

  const remove = async (game) => {
    if (!window.confirm(`Delete ${game.name} from the store? Customers keep the copies they already bought.`)) return;
    try {
      await api(`/shop/${game._id}`, { method: "DELETE", signedIn: true });
      toast.success(`${game.name} deleted`);
      reload();
    } catch (problem) {
      toast.error(problem.message);
    }
  };

  if (loading) return <PageLoader />;
  if (error) {
    return (
      <div className="page">
        <ErrorNote text="The store did not answer." onRetry={reload} />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Games and keys</h1>
        <button className="btn btn-primary" onClick={() => open({ new: "1" })}>
          Add a game
        </button>
      </div>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search games"
        aria-label="Search games"
        className="input input-bordered mb-4 w-full bg-base-200 sm:max-w-sm"
      />
      {shown.length === 0 ? (
        <Empty title="No games match" />
      ) : (
        <ul className="panel divide-y divide-white/10">
          {shown.map((game) => (
            <li key={game._id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4">
              <GameCover src={game.image} name={game.name} className="h-16 w-12 shrink-0 rounded" />
              <div className="min-w-0 flex-1 basis-48">
                <Link to={`/details/${game._id}`} className="link-hover font-medium text-white">
                  {game.name}
                </Link>
                <p className="muted truncate text-sm">{game.category}</p>
              </div>
              <div className="flex w-40 items-center gap-2">
                <Price game={game} />
                <DiscountBadge percent={game.discountPercent} />
              </div>
              <p className="w-20 text-sm tabular-nums">
                {stock.data ? `${stock.data[game._id] || 0} keys` : stock.error ? "No data" : "…"}
              </p>
              <div className="flex gap-1">
                <button className="btn btn-neutral btn-sm" onClick={() => open({ keys: game._id })}>
                  Add keys
                </button>
                <button className="btn btn-neutral btn-sm" onClick={() => open({ edit: game._id })}>
                  Edit
                </button>
                <button className="btn btn-ghost btn-sm text-error" onClick={() => remove(game)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {(params.get("new") || editing) && (
        <Modal title={editing ? `Edit ${editing.name}` : "Add a game"} onClose={close} wide>
          <GameForm
            game={editing}
            onSaved={() => {
              close();
              reload();
            }}
          />
        </Modal>
      )}
      {stocking && (
        <Modal title={`Add keys for ${stocking.name}`} onClose={close}>
          <KeysForm
            game={stocking}
            onSaved={() => {
              close();
              stock.reload();
            }}
          />
        </Modal>
      )}
    </div>
  );
};

export default AdminGames;
