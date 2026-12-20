import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { api } from "../lib/api";
import { normalizeGame } from "../lib/games";
import { readStorage, writeStorage } from "../lib/storage";
import { CatalogContext } from "./contexts";

const CACHE = "gv_catalog";

const readCache = () => {
  const cached = readStorage(CACHE, null);
  return Array.isArray(cached) && cached.length ? cached : null;
};

/** Shows the catalog from the last visit at once, then replaces it with the live one. */
const CatalogProvider = ({ children }) => {
  const [raw, setRaw] = useState(readCache);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [slow, setSlow] = useState(false);

  const reload = useCallback(async () => {
    setStatus("loading");
    const timer = setTimeout(() => setSlow(true), 4000);
    try {
      const games = await api("/shop");
      if (!Array.isArray(games)) throw new Error("Unexpected catalog");
      setRaw(games);
      writeStorage(CACHE, games);
      setStatus("ready");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timer);
      setSlow(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => {
    const games = (raw || []).map(normalizeGame);
    return {
      games,
      byId: new Map(games.map((game) => [game._id, game])),
      loading: !raw && status === "loading",
      error: !raw && status === "error",
      live: status === "ready",
      slow: slow && !raw,
      reload,
    };
  }, [raw, status, slow, reload]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

CatalogProvider.propTypes = { children: PropTypes.node };

export default CatalogProvider;
