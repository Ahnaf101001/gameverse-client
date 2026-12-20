import { Link, useNavigate, useParams } from "react-router-dom";
import { FaHeart, FaKey, FaRegHeart } from "react-icons/fa";
import { useCatalog, useStore } from "../context/contexts";
import { SPECS, filterGames } from "../lib/games";
import { useTitle } from "../lib/hooks";
import GameCover from "../components/GameCover";
import GameGrid from "../components/GameGrid";
import { DiscountBadge, Price, Rating } from "../components/GameBits";
import { Empty, ErrorNote, PageLoader } from "../components/Feedback";

const GameDetails = () => {
  const { id } = useParams();
  const { games, byId, error, live, slow, reload } = useCatalog();
  const { inCart, inWishlist, addToCart, toggleWish } = useStore();
  const navigate = useNavigate();
  const game = byId.get(id);
  useTitle(game?.name || "Game");

  if (!game) {
    if (error) {
      return (
        <div className="page">
          <ErrorNote text="The store did not answer. It may still be waking up." onRetry={reload} />
        </div>
      );
    }
    if (!live) return <PageLoader text={slow ? "The store is waking up. This can take up to a minute." : undefined} />;
    return (
      <div className="page">
        <Empty title="This game is not in the store" to="/shop" action="Browse games" />
      </div>
    );
  }

  const saved = inWishlist(id);
  const owned = inCart(id);
  const related = filterGames(games, {})
    .filter((other) => other._id !== id && other.genres.some((genre) => game.genres.includes(genre)))
    .slice(0, 5);

  return (
    <div className="page">
      <div className="grid gap-8 md:grid-cols-[minmax(0,20rem)_1fr] lg:gap-12">
        <GameCover src={game.image} name={game.name} eager className="aspect-[3/4] w-full max-w-xs rounded-box md:max-w-none" />
        <div className="flex flex-col items-start gap-5">
          <div>
            <h1 className="text-3xl sm:text-5xl">{game.name}</h1>
            <p className="muted mt-2 flex flex-wrap items-center gap-x-4">
              {game.company} <Rating value={game.rating} />
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {game.genres.map((genre) => (
              <Link key={genre} to={`/shop?genre=${encodeURIComponent(genre)}`} className="badge badge-neutral hover:text-primary">
                {genre}
              </Link>
            ))}
          </div>
          <p className="max-w-prose text-lg leading-relaxed">{game.short_description}</p>
          {game.platforms.length > 0 && (
            <p>
              <span className="muted">Available on:</span> {game.platforms.join(", ")}
            </p>
          )}

          <div className="panel w-full max-w-xl p-5">
            <div className="mb-4 flex items-center gap-3">
              <Price game={game} large />
              <DiscountBadge percent={game.discountPercent} />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                className="btn btn-primary flex-1"
                onClick={() => {
                  if (!owned) addToCart(game);
                  navigate("/orders");
                }}
              >
                {owned ? "Go to cart" : game.finalPrice === 0 ? "Get it free" : "Buy now"}
              </button>
              {!owned && (
                <button className="btn btn-neutral" onClick={() => addToCart(game)}>
                  Add to cart
                </button>
              )}
              <button
                className="btn btn-square btn-neutral"
                onClick={() => toggleWish(game)}
                aria-pressed={saved}
                aria-label="Save to wishlist"
              >
                {saved ? <FaHeart className="text-secondary" /> : <FaRegHeart />}
              </button>
            </div>
            <p className="muted mt-4 flex items-start gap-2 text-sm">
              <FaKey className="mt-1 shrink-0 text-primary" aria-hidden="true" />
              {game.finalPrice === 0
                ? "Added to your library at once."
                : "Digital delivery. Your key goes to your library after we confirm your payment."}
            </p>
          </div>
        </div>
      </div>

      {game.requirements && (
        <section className="mt-14">
          <h2 className="mb-4 text-2xl">Minimum PC requirements</h2>
          <dl className="panel divide-y divide-white/10 px-5">
            {SPECS.filter(([key]) => game.requirements[key]).map(([key, label]) => (
              <div key={key} className="grid grid-cols-[7rem_1fr] gap-4 py-3">
                <dt className="muted">{label}</dt>
                <dd>{game.requirements[key]}</dd>
              </div>
            ))}
          </dl>
          <p className="muted mt-2 text-sm">A guide only. Game updates can change these, so check the publisher&apos;s page before you buy.</p>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl">More like this</h2>
          <GameGrid games={related} />
        </section>
      )}
    </div>
  );
};

export default GameDetails;
