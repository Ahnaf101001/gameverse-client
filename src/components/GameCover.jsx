import { useState } from "react";
import PropTypes from "prop-types";
import { coverUrl } from "../lib/games";

/** A cover that fails to load becomes a tile with the game's name. */
const GameCover = ({ src, name, className = "", eager = false }) => {
  const url = coverUrl(src);
  const [failed, setFailed] = useState(null);
  if (!url || failed === url) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`flex items-center justify-center overflow-hidden bg-gradient-to-br from-neutral to-base-300 p-2 text-center ${className}`}
      >
        <span className="line-clamp-3 font-display text-sm font-bold text-primary" aria-hidden="true">
          {name}
        </span>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={name}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(url)}
      className={`bg-neutral object-cover ${className}`}
    />
  );
};

GameCover.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string.isRequired,
  className: PropTypes.string,
  eager: PropTypes.bool,
};

export default GameCover;
