import PropTypes from "prop-types";
import { FaStar } from "react-icons/fa";
import { money, priceLabel } from "../lib/games";

export const Price = ({ game, large = false }) => (
  <span className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
    <span className={`font-semibold text-white ${large ? "text-3xl" : ""}`}>{priceLabel(game.finalPrice)}</span>
    {game.discountPercent > 0 && (
      <s className="text-sm text-base-content/60">
        <span className="sr-only">Was </span>
        {money(game.price)}
      </s>
    )}
  </span>
);
Price.propTypes = { game: PropTypes.object.isRequired, large: PropTypes.bool };

export const Rating = ({ value }) => (
  <span className="inline-flex items-center gap-1 text-sm tabular-nums" title={`${value} out of 5`}>
    <FaStar className="text-accent" aria-hidden="true" />
    {value}
    <span className="sr-only">out of 5</span>
  </span>
);
Rating.propTypes = { value: PropTypes.number.isRequired };

export const DiscountBadge = ({ percent }) =>
  percent > 0 ? <span className="badge badge-accent font-semibold">-{percent}%</span> : null;
DiscountBadge.propTypes = { percent: PropTypes.number };
