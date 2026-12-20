// Platforms and minimum PC specs for the starting catalog. Values that an admin
// saves on a game always win over these.
const ALL = ["PC", "PlayStation", "Xbox"];
const EVERYWHERE = [...ALL, "Switch"];
const spec = (os, cpu, ram, gpu, storage) => ({ os, cpu, ram, gpu, storage });
const W10 = "Windows 10 64-bit";

const FACTS = {
  "Fortnite": [[...EVERYWHERE, "Mobile"], spec(W10, "Core i3-3225", "8 GB", "Intel HD 4000", "30 GB")],
  "Grand Theft Auto V": [ALL, spec(W10, "Core 2 Quad Q6600", "4 GB", "GeForce 9800 GT 1 GB", "120 GB")],
  "League of Legends": [["PC", "Mac"], spec(W10, "Core i3-530", "4 GB", "GeForce 9600 GT", "16 GB")],
  "Red Dead Redemption 2": [ALL, spec(W10, "Core i5-2500K", "8 GB", "GeForce GTX 770 2 GB", "150 GB")],
  "Minecraft": [[...EVERYWHERE, "Mac", "Mobile"], spec(W10, "Core i3-3210", "4 GB", "Intel HD 4000", "4 GB")],
  "Assassin's Creed Valhalla": [ALL, spec(W10, "Core i5-4460", "8 GB", "GeForce GTX 960 4 GB", "160 GB")],
  "The Witcher 3: Wild Hunt": [EVERYWHERE, spec(W10, "Core i5-2500K", "6 GB", "GeForce GTX 660", "50 GB")],
  "The Legend of Zelda: Breath of the Wild": [["Switch"]],
  "God of War": [["PC", "PlayStation"], spec(W10, "Core i5-2500K", "8 GB", "GeForce GTX 960 4 GB", "70 GB")],
  "Apex Legends": [EVERYWHERE, spec(W10, "Core i3-6300", "6 GB", "GeForce GTX 950", "75 GB")],
  "Among Us": [[...EVERYWHERE, "Mobile"], spec(W10, "Any dual-core", "1 GB", "Any with DirectX 10", "1 GB")],
  "Genshin Impact": [["PC", "PlayStation", "Xbox", "Mobile"], spec(W10, "Core i5", "8 GB", "GeForce GT 1030", "150 GB")],
  "Call of Duty: Modern Warfare II": [ALL, spec(W10, "Core i3-6100", "8 GB", "GeForce GTX 960", "125 GB")],
  "Valorant": [ALL, spec(W10, "Core 2 Duo E8400", "4 GB", "Intel HD 4000", "40 GB")],
  "Horizon Forbidden West": [["PC", "PlayStation"], spec(W10, "Core i3-8100", "16 GB", "GeForce GTX 1650 4 GB", "150 GB")],
  "Elden Ring": [ALL, spec(W10, "Core i5-8400", "12 GB", "GeForce GTX 1060 3 GB", "60 GB")],
  "Cyberpunk 2077": [ALL, spec(W10, "Core i7-6700", "12 GB", "GeForce GTX 1060 6 GB", "70 GB SSD")],
  "Dark Souls III": [ALL, spec(W10, "Core i3-2100", "4 GB", "GeForce GTX 750 Ti", "25 GB")],
  "Overwatch 2": [EVERYWHERE, spec(W10, "Core i3", "6 GB", "GeForce GTX 600 series", "50 GB")],
  "FIFA 23": [EVERYWHERE, spec(W10, "Core i5-6600K", "8 GB", "GeForce GTX 1050 Ti 4 GB", "100 GB")],
};

export const factsFor = (name) => {
  const [platforms = [], requirements = null] = FACTS[name] || [];
  return { platforms, requirements };
};
