// // Service Worker for offline support

// const CACHE_NAME = "car-trader-cache-v1"
// const STATIC_ASSETS = [
//   "/",
//   "/index.html",
//   "/placeholder.png",
//   "/static/js/main.chunk.js",
//   "/static/js/0.chunk.js",
//   "/static/js/bundle.js",
//   "/manifest.json",
//   "/favicon.ico",
// ]

// // Install event - cache static assets
// self.addEventListener("install", (event) => {
//   event.waitUntil(
//     caches.open(CACHE_NAME).then((cache) => {
//       console.log("Opened cache")
//       return cache.addAll(STATIC_ASSETS)
//     }),
//   )
// })

// // Activate event - clean up old caches
// self.addEventListener("activate", (event) => {
//   const cacheWhitelist = [CACHE_NAME]
//   event.waitUntil(
//     caches.keys().then((cacheNames) => {
//       return Promise.all(
//         cacheNames.map((cacheName) => {
//           if (cacheWhitelist.indexOf(cacheName) === -1) {
//             return caches.delete(cacheName)
//           }
//         }),
//       )
//     }),
//   )
// })

// // Fetch event - serve from cache or network
// self.addEventListener("fetch", (event) => {
//   event.respondWith(
//     caches.match(event.request).then((response) => {
//       // Cache hit - return response
//       if (response) {
//         return response
//       }

//       // Clone the request because it's a one-time use
//       const fetchRequest = event.request.clone()

//       // For non-HTML/CSS/JS/Image requests, just fetch from network
//       if (
//         !fetchRequest.url.includes(".html") &&
//         !fetchRequest.url.includes(".js") &&
//         !fetchRequest.url.includes(".css") &&
//         !fetchRequest.url.includes(".png") &&
//         !fetchRequest.url.includes(".jpg") &&
//         !fetchRequest.url.includes(".jpeg") &&
//         !fetchRequest.url.includes(".svg") &&
//         !fetchRequest.url.includes(".gif")
//       ) {
//         return fetch(fetchRequest)
//       }

//       // For important assets, try network and cache the result
//       return fetch(fetchRequest)
//         .then((response) => {
//           // Check if we received a valid response
//           if (!response || response.status !== 200 || response.type !== "basic") {
//             return response
//           }

//           // Clone the response because it's a one-time use
//           const responseToCache = response.clone()

//           caches.open(CACHE_NAME).then((cache) => {
//             cache.put(event.request, responseToCache)
//           })

//           return response
//         })
//         .catch(() => {
//           // If fetch fails (offline), try to return a generic placeholder for images
//           if (
//             fetchRequest.url.includes(".png") ||
//             fetchRequest.url.includes(".jpg") ||
//             fetchRequest.url.includes(".jpeg") ||
//             fetchRequest.url.includes(".svg") ||
//             fetchRequest.url.includes(".gif")
//           ) {
//             return caches.match("/placeholder.png")
//           }
//         })
//     }),
//   )
// })

// // Handle background sync for offline actions
// self.addEventListener("sync", (event) => {
//   if (event.tag === "sync-data") {
//     event.waitUntil(syncData())
//   }
// })

// // Function to sync data when back online
// function syncData() {
//   // This would be implemented to sync any offline actions
//   console.log("Syncing data after coming back online")
//   return Promise.resolve()
// }
