import { factsFor } from "./gameFacts";

export const PLATFORMS = ["PC", "PlayStation", "Xbox", "Switch", "Mac", "Mobile"];

const COVERS = new Set([
  "ac-valhalla", "among-us", "apex-legends-cover", "cod-mw-2", "cyberpunk-2077-box-art", "dark-souls-3", "download",
  "elden-ring-box-art", "fifa-23", "fortnite-ezgif-com-webp-to-jpg-converter", "genshin-impact", "god-of-war",
  "grand-theft-auto-v", "horizon", "images", "league-of-legends", "minecraft-cover", "red-dead-redemption-2",
  "valorant", "witcher-3-cover-art",
]);

/** The image host drops connections, so the known covers are served from our own site. */
export const coverUrl = (url = "") => {
  if (!/^https:\/\/i\.ibb\.co(\.com)?\//.test(url)) return url;
  const file = url.split("/").pop().replace(/\.\w+$/, "").toLowerCase();
  return COVERS.has(file) ? `/covers/${file}.webp` : url;
};

const cents = (amount) => Math.round(amount * 100);

// Same rounding as the server, which has the final say at checkout.
export const salePrice = ({ price, discountPercent = 0 }) =>
  Math.round((cents(price) * (100 - discountPercent)) / 100) / 100;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (amount) => dollars.format(Number(amount) || 0);
export const priceLabel = (amount) => (amount === 0 ? "Free" : money(amount));

/** Adds what the pages need, and repairs missing or odd values from the database. */
export const normalizeGame = (game) => {
  const facts = factsFor(game.name);
  const price = Number(game.price) || 0;
  const discountPercent = price > 0 ? Number(game.discountPercent) || 0 : 0;
  const ownSpecs = game.requirements && Object.keys(game.requirements).length ? game.requirements : null;
  return {
    ...game,
    name: game.name || "Untitled game",
    company: game.company || "",
    category: game.category || "",
    short_description: game.short_description || "",
    price,
    discountPercent,
    finalPrice: salePrice({ price, discountPercent }),
    rating: Math.min(5, Math.max(0, Number(game.rating) || 0)),
    genres: String(game.category || "").split(",").map((genre) => genre.trim()).filter(Boolean),
    platforms: game.platforms?.length ? game.platforms : facts.platforms,
    requirements: ownSpecs || facts.requirements,
  };
};

export const PRICE_RANGES = {
  free: ["Free to play", (price) => price === 0],
  under30: ["Under $30", (price) => price > 0 && price < 30],
  "30to60": ["$30 to $60", (price) => price >= 30 && price <= 60],
  over60: ["Over $60", (price) => price > 60],
};

const SORTS = {
  featured: (a, b) => b.discountPercent - a.discountPercent || b.rating - a.rating,
  price_asc: (a, b) => a.finalPrice - b.finalPrice,
  price_desc: (a, b) => b.finalPrice - a.finalPrice,
  rating: (a, b) => b.rating - a.rating,
  name: (a, b) => a.name.localeCompare(b.name),
};

export const filterGames = (games, { q = "", genre, platform, price, deals, sort }) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return games
    .filter((game) => {
      const haystack = `${game.name} ${game.company} ${game.category}`.toLowerCase();
      return (
        words.every((word) => haystack.includes(word)) &&
        (!genre || game.genres.includes(genre)) &&
        (!platform || game.platforms.includes(platform)) &&
        (!PRICE_RANGES[price] || PRICE_RANGES[price][1](game.finalPrice)) &&
        (!deals || game.discountPercent > 0)
      );
    })
    .sort(SORTS[sort] || SORTS.featured);
};

/** Requirement fields and their labels. */
export const SPECS = [
  ["os", "System"],
  ["cpu", "Processor"],
  ["ram", "Memory"],
  ["gpu", "Graphics"],
  ["storage", "Storage"],
];
