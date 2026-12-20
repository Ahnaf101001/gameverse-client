import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { useCatalog } from "../context/contexts";
import { filterGames } from "../lib/games";
import { useTitle } from "../lib/hooks";
import GameGrid from "../components/GameGrid";

const Shelf = ({ title, to, games }) => (
  <section className="mt-14">
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <Link to={to} className="link-hover link whitespace-nowrap text-primary">
        See all
      </Link>
    </div>
    <GameGrid games={games.slice(0, 5)} skeletons={5} />
  </section>
);
Shelf.propTypes = { title: PropTypes.string.isRequired, to: PropTypes.string.isRequired, games: PropTypes.array.isRequired };

const Home = () => {
  useTitle("Digital games store");
  const { games } = useCatalog();
  const onSale = filterGames(games, { deals: true });
  const top = filterGames(games, { sort: "rating" }).filter((game) => game.price > 0);
  const free = filterGames(games, { price: "free" });
  const genres = [...new Set(games.flatMap((game) => game.genres))].sort();

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <img src="/hero.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-base-300 via-base-300/80 to-base-300/10" />
        <div className="mx-auto flex min-h-[24rem] max-w-7xl flex-col justify-center gap-6 px-4 py-16 sm:min-h-[30rem] sm:px-6">
          <h1 className="max-w-xl text-4xl sm:text-6xl">Find your next favorite game</h1>
          <p className="max-w-md text-lg">Pay with bKash or Nagad. Your keys stay in your library, ready when you are.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop" className="btn btn-primary">
              Browse games
            </Link>
            <Link to="/deals" className="btn border-white/20 bg-base-300/60 hover:bg-base-300">
              See deals
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        {onSale.length > 0 && <Shelf title="On sale now" to="/deals" games={onSale} />}
        <Shelf title="Top rated" to="/shop?sort=rating" games={top} />
        {genres.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-2xl sm:text-3xl">Browse by genre</h2>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <Link key={genre} to={`/shop?genre=${encodeURIComponent(genre)}`} className="btn btn-neutral btn-sm">
                  {genre}
                </Link>
              ))}
            </div>
          </section>
        )}
        {free.length > 0 && <Shelf title="Free to play" to="/shop?price=free" games={free} />}
      </div>
    </>
  );
};

export default Home;
