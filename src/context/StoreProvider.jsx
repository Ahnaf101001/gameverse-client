import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { api } from "../lib/api";
import { readStorage, writeStorage } from "../lib/storage";
import { StoreContext, useAuth, useCatalog } from "./contexts";

const useIdList = (key) => {
  const [ids, setIds] = useState(() => {
    const saved = readStorage(key, []);
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  });
  useEffect(() => writeStorage(key, ids), [key, ids]);
  // Keep two open tabs in step.
  useEffect(() => {
    const onStorage = (event) => event.key === key && setIds(readStorage(key, []));
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);
  return [ids, setIds];
};

const StoreProvider = ({ children }) => {
  const { byId } = useCatalog();
  const { user } = useAuth();
  const [cartIds, setCartIds] = useIdList("gv_cart");
  const [wishIds, setWishIds] = useIdList("gv_wishlist");

  const addToCart = useCallback(
    (game) => {
      setCartIds((ids) => (ids.includes(game._id) ? ids : [...ids, game._id]));
      toast.success(`${game.name} is in your cart`);
    },
    [setCartIds]
  );

  const removeFromCart = useCallback((id) => setCartIds((ids) => ids.filter((x) => x !== id)), [setCartIds]);
  const clearCart = useCallback(() => setCartIds([]), [setCartIds]);

  const toggleWish = useCallback(
    (game) => {
      const saved = wishIds.includes(game._id);
      setWishIds((ids) => (saved ? ids.filter((x) => x !== game._id) : [...ids, game._id]));
      toast.info(saved ? `${game.name} removed from your wishlist` : `${game.name} saved to your wishlist`);
    },
    [wishIds, setWishIds]
  );

  // The first version of the site kept carts on the server. Bring those over once.
  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    api("/orders", { signedIn: true })
      .then(async (old) => {
        if (!old.length) return;
        setCartIds((ids) => [...new Set([...ids, ...old.map((item) => item.service).filter(Boolean)])]);
        await Promise.all(old.map((item) => api(`/orders/${item._id}`, { method: "DELETE", signedIn: true })));
      })
      .catch(() => {});
  }, [uid, setCartIds]);

  const value = useMemo(
    () => ({
      // Games that were taken out of the catalog drop out of the cart too.
      cart: cartIds.map((id) => byId.get(id)).filter(Boolean),
      wishlist: wishIds.map((id) => byId.get(id)).filter(Boolean),
      inCart: (id) => cartIds.includes(id),
      inWishlist: (id) => wishIds.includes(id),
      addToCart,
      removeFromCart,
      clearCart,
      toggleWish,
    }),
    [cartIds, wishIds, byId, addToCart, removeFromCart, clearCart, toggleWish]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

StoreProvider.propTypes = { children: PropTypes.node };

export default StoreProvider;
