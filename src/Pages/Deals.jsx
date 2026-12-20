import { useCatalog } from "../context/contexts";
import { filterGames } from "../lib/games";
import { useTitle } from "../lib/hooks";
import GameGrid from "../components/GameGrid";
import { Empty } from "../components/Feedback";

const Deals = () => {
  useTitle("Deals");
  const { games } = useCatalog();
  const onSale = filterGames(games, { deals: true });
  const budget = filterGames(games, { price: "under30", sort: "price_asc" }).filter((game) => !game.discountPercent);
  const free = filterGames(games, { price: "free" });

  return (
    <div className="page">
      <h1 className="page-title mb-6">Deals</h1>
      <GameGrid
        games={onSale}
        empty={<Empty title="No sales right now" text="Save a game to your wishlist and check back. These cost little or nothing every day." />}
      />
      {budget.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl">Under $30</h2>
          <GameGrid games={budget} />
        </section>
      )}
      {free.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl">Free to play</h2>
          <GameGrid games={free} />
        </section>
      )}
    </div>
  );
};

export default Deals;
