// After a deploy, the old build's hashed chunks (e.g. CheckoutPage-OLDHASH.js) no longer
// exist. A tab or app opened before the deploy still asks for them and the lazy import
// fails. Reloading fetches the new index.html with the new chunk names.

const RELOAD_KEY = "stale-chunk-reload-at";
const RELOAD_COOLDOWN_MS = 10_000; // never loop if the reload does not fix it

const CHUNK_ERROR_PATTERN =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError|Loading chunk [\w-]+ failed/i;

export function isStaleChunkError(error) {
  const message = typeof error === "string" ? error : error?.message || "";
  return CHUNK_ERROR_PATTERN.test(message);
}

/** Reloads the page once; returns false if a reload already happened moments ago. */
export function reloadForStaleChunk() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable (private mode): still reload once
  }
  window.location.reload();
  return true;
}

/** Vite fires this when preloading a lazy chunk fails. */
export function installStaleChunkReload() {
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForStaleChunk()) event.preventDefault();
  });
}
