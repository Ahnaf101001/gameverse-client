/** localStorage can be full, blocked or hold broken data. None of that may break the page. */
export const readStorage = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing is lost for this visit, it is only not remembered.
  }
};
