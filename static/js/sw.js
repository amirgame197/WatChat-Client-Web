const DYNAMIC_CACHE = "dynamic-v260";
const DYNAMIC_EXTENSIONS = [
    ".html", ".css", ".js"
];

const STATIC_CACHE = "static-v002";
const STATIC_EXTENSIONS = [
    ".wasm", ".br",                                   // ? Wasm and Brotli modules
    ".woff2", ".woff", ".ttf",                        // ? Font files
    ".mp3", ".wav", ".ogg", ".m4a",                   // ? Audio files
    ".gif", ".mp4", ".webm", ".mov",                  // ? Video files
    ".png", ".jpg", ".jpeg", ".svg", ".webp", ".ico", // ? Image files
];

const dynamicPrefix = DYNAMIC_CACHE.split('-v')[0];
const staticPrefix = STATIC_CACHE.split('-v')[0];

const STATIC_CACHE_EXPIRE = 30; // ? Days

self.addEventListener("install", () => {
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        // ! Delete old dynamic caches (keep only current version)
        const keys = await caches.keys();
        await Promise.all(
            keys
                .filter(key => 
                    (key.startsWith(dynamicPrefix) && key !== DYNAMIC_CACHE) ||
                    (key.startsWith(staticPrefix) && key !== STATIC_CACHE)
                )
                .map(key => caches.delete(key))
        );

        await self.clients.claim();
        const clients = await self.clients.matchAll();

        // ? Post version number to the page
        for (const client of clients) {
            client.postMessage({
                type: "VERSION",
                value: Number(DYNAMIC_CACHE.split('v')[1])
            });
        }
    })());
});

self.addEventListener("fetch", event => {
    const req = event.request;
    const url = new URL(req.url);

    // ? Only cache GET requests
    if (req.method !== "GET") return;

    // ? Only same-origin
    if (url.origin !== self.location.origin) return;

    // ! Dynamic asset caching (cache-first)
    if (DYNAMIC_EXTENSIONS.some(ext => url.pathname.toLowerCase().endsWith(ext.toLowerCase()))) {
        event.respondWith(cacheFirst(req, true));
        return;
    }

    // ! Static asset caching (cache-first)
    if (STATIC_EXTENSIONS.some(ext => url.pathname.toLowerCase().endsWith(ext.toLowerCase())) || url.pathname.toLowerCase().includes("/avatars/") || 
                                                                                                 url.pathname.toLowerCase().includes("/robohash/")) {
        event.respondWith(cacheFirst(req));
        return;
    }

    // ! HTML pages (network-first)
    if (req.headers.get("accept")?.includes("text/html")) {
        event.respondWith(networkFirst(req));
        return;
    }
});

function shouldForceFull(req) {
    return /\.(webm|gif)$/i.test(req.url);
}

async function cacheFirst(req, isDynamic = false) {
    const cache = await caches.open(isDynamic ? DYNAMIC_CACHE : STATIC_CACHE);
    
    // ? Create a clean URL without search parameters
    const url = new URL(req.url);
    const cleanUrl = url.origin + url.pathname;

    // # Check the cache using the cleanUrl
    const cached = await cache.match(cleanUrl);
    if (cached) {
        if (!isDynamic) {
            const cachedAt = Number(cached.headers.get("sw-cached-at") || 0);
            const maxAge = STATIC_CACHE_EXPIRE * 24 * 60 * 60 * 1000;

            if (cachedAt && (Date.now() - cachedAt) > maxAge) {
                await cache.delete(cleanUrl);
            } else {
                return cached;
            }
        } else {
            return cached;
        }
    }

    // ? If not in cache, fetch with search parameters
    let res;
    if (shouldForceFull(req)) {
        res = await fetch(req, { headers: { Range: '' } });
    } else {
        res = await fetch(req);
    }

    // ! Save the response to the cache using the cleanUrl as the key
    if (res.ok) { 
        if (!isDynamic) {
            const headers = new Headers(res.headers);
            headers.set("sw-cached-at", Date.now().toString());

            const responseToCache = new Response(res.clone().body, {
                status: res.status,
                statusText: res.statusText,
                headers
            });

            await cache.put(cleanUrl, responseToCache.clone());
        } else {
            await cache.put(cleanUrl, res.clone());
        }

        return res;
    } else {
        return new Response(`Error Fetching Request: ${res.status}`);
    }
}

async function networkFirst(req) {
    const cache = await caches.open(STATIC_CACHE);
    const url = new URL(req.url);
    const cleanUrl = url.origin + url.pathname;

    try {
        let res;
        // # Fetch using the original request
        if (shouldForceFull(req)) {
            res = await fetch(req, { headers: { Range: '' } });
        } else {
            res = await fetch(req);
        }
        
        // # Save using the cleanUrl
        if (res.ok) { 
            cache.put(cleanUrl, res.clone());
            return res;
        } else {
            return new Response(`Error Fetching Request: ${res.status}`);
        }
    } catch {
        // ? Fallback to cache using the cleanUrl
        return cache.match(cleanUrl);
    }
}

self.addEventListener("push", event => {
    let data = { title: "Notification", content: "", url: "/" };

    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data = { title: "Notification", content: event.data.text(), url: "/" };
        }
    }

    event.waitUntil(
        self.registration.showNotification(data.title, {
            body: data.content,
            data: {
                url: data.url || "/"
            }
        })
    );
});

self.addEventListener("notificationclick", event => {
    event.notification.close();
    const url = event.notification.data?.url || "/";
    
    event.waitUntil(
        clients.openWindow(url)
    );
});

async function refreshClient() {
    const clientsList = await clients.matchAll({
        type: "window",
        includeUncontrolled: true
    });

    for (const client of clientsList) {
        client.navigate(client.url);
    }
}

self.addEventListener("message", async event => {
    const data = event.data;

    switch (data.type) {
        case "CLEAR_DYNAMIC_CACHE":
            await Promise.all(
                (await caches.keys())
                    .filter(key => (key.startsWith(dynamicPrefix)))
                    .map(key => caches.delete(key))
            );
            // ! Clear dynamic cache and refresh the page
            
            refreshClient();
            break;
        
        case "CLEAR_STATIC_CACHE":
            await Promise.all(
                (await caches.keys())
                    .filter(key => (key.startsWith(staticPrefix)))
                    .map(key => caches.delete(key))
            );
            // ! Clear static cache and refresh the page

            refreshClient();
            break;
    }
});