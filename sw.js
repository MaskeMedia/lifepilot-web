// Nur die App-Hülle wird gespeichert, nie Daten vom Server.
const C = "lp-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const merken = (r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; };
  if (u.pathname.includes("/assets/")) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(merken)));
  else e.respondWith(fetch(e.request).then(merken).catch(() => caches.match(e.request).then((r) => r || caches.match("./"))));
});
// Mitteilungen von Claude. iOS verlangt, dass jede Nachricht auch angezeigt wird.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* leere Nachricht */ }
  e.waitUntil(self.registration.showNotification(d.titel || "Claude", { body: d.text || "", tag: d.tag || undefined, renotify: !!d.tag, icon: "./icon-192.png" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((f) => {
    if (!f.length) return self.clients.openWindow("./#claude");
    f[0].postMessage("claude"); return f[0].focus();
  }));
});
