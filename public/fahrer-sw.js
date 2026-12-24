// Always use the network. A cached departure or a queued publish could mislead passengers.
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate' || new URL(event.request.url).pathname !== '/fahrer') return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="de"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Daddy Taxi</title><body style="background:#DFE9C6;color:#12261C;font:20px system-ui;padding:24px"><h1>Du bist offline</h1><p>Für die Heimfahrt brauchst du eine Internetverbindung.</p><a href="/fahrer">Erneut versuchen</a></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  )));
});
