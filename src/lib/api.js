import { auth } from "./firebase";

const LIVE_SERVER = "https://gameverse-server.onrender.com";

export const SERVER = (
  import.meta.env.VITE_SERVER_URL || (import.meta.env.PROD ? LIVE_SERVER : "http://localhost:5000")
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const requestOnce = async (path, { method, body, signedIn, timeout }) => {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (signedIn) {
    if (!auth.currentUser) throw new ApiError("Please sign in first.", 401);
    headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  }

  let response;
  try {
    response = await fetch(`${SERVER}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw new ApiError("Could not reach the store. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.message || "Something went wrong. Please try again.", response.status);
  }
  return data;
};

/**
 * Reads are retried, because the free server sleeps when idle and can take a
 * minute to wake up. A POST that changes nothing can pass `isRead`. Writes are sent once, so nothing is ever done twice.
 */
export const api = async (path, { method = "GET", body, signedIn = false, isRead = method === "GET" } = {}) => {
  const retries = isRead ? 3 : 0;
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await requestOnce(path, { method, body, signedIn, timeout: isRead ? 40000 : 90000 });
    } catch (error) {
      const temporary = error.status === 0 || [502, 503, 504].includes(error.status);
      if (!temporary || attempt >= retries) throw error;
      await wait(1500 * (attempt + 1));
    }
  }
};
