/* VEREDA — vista previa de la carta (11-dic-2026), para mandar por link.
   No guarda nada en el teléfono: así no toca la carta del QR (/menu/), que
   sigue siendo la de Café Conexión. Cuando VEREDA salga en vivo, esta carpeta
   se borra. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));
