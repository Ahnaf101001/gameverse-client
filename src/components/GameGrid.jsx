import PropTypes from "prop-types";
import { useCatalog } from "../context/contexts";
import { ErrorNote } from "./Feedback";
import GameCard from "./GameCard";

/** The game grid with its loading, slow-server and error states. */
const GameGrid = ({ games, skeletons = 10, empty = null }) => {
  const { loading, error, slow, reload } = useCatalog();
  if (error) return <ErrorNote text="The store did not answer. It may still be waking up." onRetry={reload} />;
  if (loading) {
    return (
      <div role="status">
        <p className={slow ? "mb-4 text-accent" : "sr-only"}>
          {slow ? "The store is waking up. The first visit can take up to a minute." : "Loading games"}
        </p>
        <div className="game-grid" aria-hidden="true">
          {Array.from({ length: skeletons }, (_, index) => (
            <div key={index} className="panel overflow-hidden">
              <div className="skeleton aspect-[3/4] rounded-none" />
              <div className="space-y-3 p-4">
                <div className="skeleton h-4 w-4/5" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-5 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (!games.length) return empty;
  return (
    <div className="game-grid">
      {games.map((game, index) => (
        <GameCard key={game._id} game={game} eager={index < 5} />
      ))}
    </div>
  );
};

GameGrid.propTypes = { games: PropTypes.array.isRequired, skeletons: PropTypes.number, empty: PropTypes.node };

export default GameGrid;
