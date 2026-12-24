// Jeu jouable hors ligne : réseau d'abord pour rester à jour, copie locale sinon.
/** Les fichiers du jeu, et le numéro de sa version : `vite.config.ts` les écrit ici à chaque construction. */
const FILES = ["assets/index-DgAsNcte.js","assets/dist-BISranZd.js","assets/esm-C70P3Pc1.js","assets/preload-helper-R788qrqa.js","assets/web-DKps1HOR.js","assets/index-D2JP7KS7.css","assets/lilita-one-latin-400-normal-87r-Z-Re.woff2","assets/rubik-latin-400-normal-j0pmKyiQ.woff2","assets/rubik-latin-500-normal-1os41rQk.woff2","assets/rubik-latin-700-normal-D-tMm-eS.woff2","icon-192.png","manifest.webmanifest"];
const NAME = 'caldera-d43c5a8a95d6';

self.addEventListener('install', (event) => {
  event.waitUntil(keepGame());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(forgetOldGames().then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method === 'GET' && new URL(request.url).origin === location.origin) {
    event.respondWith(answer(request));
  }
});

/** Une copie par version, dès la première visite. S'il manque un fichier, rien ne s'installe et l'ancienne copie reste. */
async function keepGame() {
  const copy = await caches.open(NAME);
  // La page garde son nom d'une version à l'autre. `no-store` : le navigateur ne rend pas l'ancienne, et ne retient pas
  // la nouvelle tant que tout n'est pas là.
  await copy.addAll([new Request('./', { cache: 'no-store' }), ...FILES]);
  await self.skipWaiting();
}
async function forgetOldGames() {
  const names = await caches.keys(); // un même site peut héberger d'autres apps
  const old = names.filter((name) => name.startsWith('caldera-') && name !== NAME);
  await Promise.all(old.map((name) => caches.delete(name)));
}
/**
 * Rien ne s'ajoute à la copie en jouant : elle resterait un mélange de deux versions si le réseau coupait pendant une
 * mise à jour, et la page chercherait hors ligne des fichiers qu'on n'a pas.
 */
async function answer(request) {
  // `no-cache` : hors ligne, le navigateur pourrait sinon ressortir la page d'une mise à jour qui n'a pas abouti.
  const options = request.mode === 'navigate' ? { cache: 'no-cache' } : {};
  const response = await fetch(request, options).catch(() => null);
  if (response) {
    return response;
  }
  const copy = await caches.open(NAME);
  // `ignoreVary` : la page demande ses scripts avec d'autres en-têtes que l'installation, pour le même fichier.
  const kept = await copy.match(request, { ignoreSearch: true, ignoreVary: true });
  return kept ?? Response.error();
}
