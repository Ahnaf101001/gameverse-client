import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaCartPlus, FaCheck, FaHeart, FaRegHeart } from "react-icons/fa";
import { useStore } from "../context/contexts";
import GameCover from "./GameCover";
import { DiscountBadge, Price, Rating } from "./GameBits";

const GameCard = ({ game, eager }) => {
  const { inCart, inWishlist, addToCart, toggleWish } = useStore();
  const saved = inWishlist(game._id);

  return (
    <article className="panel group relative flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-primary/60">
      <div className="relative aspect-[3/4] overflow-hidden">
        <GameCover
          src={game.image}
          name={game.name}
          eager={eager}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-2 top-2">
          <DiscountBadge percent={game.discountPercent} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <h3 className="line-clamp-2 text-base leading-snug">
          {/* The link covers the whole card; the buttons sit above it. */}
          <Link to={`/details/${game._id}`} className="after:absolute after:inset-0">
            {game.name}
          </Link>
        </h3>
        <p className="muted truncate text-xs">{game.platforms.join(", ") || game.category}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <Rating value={game.rating} />
            <Price game={game} />
          </div>
          {inCart(game._id) ? (
            <Link
              to="/orders"
              className="btn btn-square btn-success btn-sm relative z-10"
              aria-label={`${game.name} is in your cart. Open cart`}
              title="In your cart"
            >
              <FaCheck />
            </Link>
          ) : (
            <button
              className="btn btn-square btn-primary btn-sm relative z-10"
              onClick={() => addToCart(game)}
              aria-label={`Add ${game.name} to cart`}
              title="Add to cart"
            >
              <FaCartPlus />
            </button>
          )}
        </div>
      </div>
      <button
        className="btn btn-circle btn-sm absolute right-2 top-2 z-10 border-none bg-base-300/80 hover:bg-base-300"
        onClick={() => toggleWish(game)}
        aria-pressed={saved}
        aria-label={`Save ${game.name} to wishlist`}
      >
        {saved ? <FaHeart className="text-secondary" /> : <FaRegHeart />}
      </button>
    </article>
  );
};

GameCard.propTypes = { game: PropTypes.object.isRequired, eager: PropTypes.bool };

export default GameCard;
