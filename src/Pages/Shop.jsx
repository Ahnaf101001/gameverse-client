import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { useCatalog } from "../context/contexts";
import { PLATFORMS, PRICE_RANGES, filterGames } from "../lib/games";
import { useTitle } from "../lib/hooks";
import GameGrid from "../components/GameGrid";

const SORTS = [
  ["", "Featured"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["rating", "Top rated"],
  ["name", "Name"],
];
const QUIET = { replace: true, preventScrollReset: true };

const Shop = () => {
  useTitle("Shop");
  const { games, loading, error } = useCatalog();
  // Filters live in the address, so they survive a refresh and can be shared.
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params);

  const set = (key, value) =>
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, QUIET);
  const clear = () => setParams({}, QUIET);

  const genres = useMemo(() => [...new Set(games.flatMap((game) => game.genres))].sort(), [games]);
  const platforms = PLATFORMS.filter((name) => games.some((game) => game.platforms.includes(name)));
  const found = filterGames(games, filters);
  const filtered = ["q", "genre", "platform", "price", "deals"].some((key) => filters[key]);

  const select = (key, label, options) => (
    <select
      aria-label={label}
      value={filters[key] || ""}
      onChange={(event) => set(key, event.target.value)}
      className={`select select-bordered w-full bg-base-200 ${filters[key] ? "border-primary" : ""}`}
    >
      {options.map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );

  return (
    <div className="page">
      <h1 className="page-title mb-6">Shop</h1>
      <div className="panel mb-6 grid grid-cols-2 gap-3 p-4 lg:grid-cols-6">
        <label className="input input-bordered col-span-2 flex items-center gap-3 bg-base-200">
          <FaSearch className="shrink-0 opacity-60" aria-hidden="true" />
          <input
            type="search"
            className="min-w-0 grow"
            placeholder="Search games or studios"
            aria-label="Search games or studios"
            value={filters.q || ""}
            onChange={(event) => set("q", event.target.value)}
          />
        </label>
        {select("genre", "Genre", [["", "All genres"], ...genres.map((genre) => [genre, genre])])}
        {select("platform", "Platform", [["", "All platforms"], ...platforms.map((name) => [name, name])])}
        {select("price", "Price", [["", "Any price"], ...Object.entries(PRICE_RANGES).map(([key, [text]]) => [key, text])])}
        {select("sort", "Sort by", SORTS)}
      </div>

      <div className="mb-5 flex min-h-8 flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {!loading && !error && (
          <p className="muted" aria-live="polite">
            {found.length} {found.length === 1 ? "game" : "games"}
          </p>
        )}
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="checkbox-primary checkbox checkbox-sm rounded"
            checked={Boolean(filters.deals)}
            onChange={(event) => set("deals", event.target.checked ? "1" : "")}
          />
          On sale only
        </label>
        {filtered && (
          <button className="link text-primary" onClick={clear}>
            Clear filters
          </button>
        )}
      </div>

      <GameGrid
        games={found}
        empty={
          <div className="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
            <h2 className="text-xl">No games match</h2>
            <p className="muted">Try another word or remove a filter.</p>
            <button className="btn btn-primary mt-2" onClick={clear}>
              Show all games
            </button>
          </div>
        }
      />
    </div>
  );
};

export default Shop;
