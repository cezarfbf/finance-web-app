/**
 * Keeps the installed PWA (iPhone home screen) on the latest deploy.
 *
 * iOS keeps a standalone app alive in memory, so reopening it does not reload the page.
 * On start and every time the app comes back to the foreground we fetch index.html
 * (bypassing the service worker cache) and compare its bundle name with the one running.
 * If a new deploy exists, the page reloads once. Data lives in IndexedDB and is kept.
 */
const BUNDLE = /\/assets\/index-[^"']+\.js/;
const TRIED = "pwa.reloadedTo";

function bundleAtual(): string | null {
  const s = [...document.scripts].map((x) => x.src).find((src) => BUNDLE.test(src));
  return s ? (s.match(BUNDLE)?.[0] ?? null) : null;
}

async function verificar(reg?: ServiceWorkerRegistration) {
  try {
    void reg?.update();
    const res = await fetch("/index.html?check=1", { cache: "no-store" });
    if (!res.ok) return;
    const novo = (await res.text()).match(BUNDLE)?.[0];
    const atual = bundleAtual();
    if (!novo || !atual || novo === atual) return;
    // Avoid a reload loop if the browser keeps serving the old bundle.
    if (sessionStorage.getItem(TRIED) === novo) return;
    sessionStorage.setItem(TRIED, novo);
    window.location.reload();
  } catch {
    // Offline or blocked: keep running the cached version.
  }
}

export function registarPwa() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", async () => {
    const reg = await navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    void verificar(reg);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") void verificar(reg);
    });
  });
}
