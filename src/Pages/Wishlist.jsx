import { useStore } from "../context/contexts";
import { useTitle } from "../lib/hooks";
import GameGrid from "../components/GameGrid";
import { Empty } from "../components/Feedback";

const Wishlist = () => {
  useTitle("Wishlist");
  const { wishlist } = useStore();
  return (
    <div className="page">
      <h1 className="page-title mb-6">Wishlist</h1>
      <GameGrid
        games={wishlist}
        skeletons={5}
        empty={<Empty title="Nothing saved yet" text="Tap the heart on a game to keep it here." to="/shop" action="Browse games" />}
      />
    </div>
  );
};

export default Wishlist;
