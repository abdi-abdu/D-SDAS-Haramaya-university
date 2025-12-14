// Service Worker for D-SDAS
// Provides offline functionality and caching

const CACHE_NAME = 'dsdas-v1.0.0';
const STATIC_CACHE = 'dsdas-static-v1';
const DYNAMIC_CACHE = 'dsdas-dynamic-v1';

// Files to cache for offline functionality
const STATIC_FILES = [
  '/',
  '/index.html',
  '/student-dashboard.html',
  '/admin-login.html',
  '/admin-dashboard.html',
  '/css/styles.css',
  '/css/admin.css',
  '/css/responsive.css',
  '/js/main.js',
  '/js/language.js',
  '/js/auth.js',
  '/js/dashboard.js',
  '/js/timer.js',
  '/js/admin-auth.js',
  '/js/admin-dashboard.js',
  '/js/admin-upload.js',
  '/js/admin-config.js',
  '/assets/hu-logo.png',
  '/manifest.json'
];

// API endpoints that should be cached
const API_CACHE_PATTERNS = [
  /\/api\/auth\//,
  /\/api\/departments/,
  /\/api\/student\//
];

// Install event - cache static files
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .then(() => {
        console.log('Service Worker: Static files cached');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Error caching static files', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve cached files or fetch from network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }
  
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        // Return cached version if available
        if (cachedResponse) {
          console.log('Service Worker: Serving from cache', request.url);
          return cachedResponse;
        }
        
        // Fetch from network
        return fetch(request)
          .then((networkResponse) => {
            // Don't cache if not a valid response
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            
            // Clone the response
            const responseToCache = networkResponse.clone();
            
            // Determine which cache to use
            const shouldCacheDynamically = shouldCacheRequest(request);
            
            if (shouldCacheDynamically) {
              caches.open(DYNAMIC_CACHE)
                .then((cache) => {
                  console.log('Service Worker: Caching dynamic content', request.url);
                  cache.put(request, responseToCache);
                });
            }
            
            return networkResponse;
          })
          .catch((error) => {
            console.log('Service Worker: Fetch failed, serving offline page', error);
            
            // Serve offline page for navigation requests
            if (request.destination === 'document') {
              return caches.match('/index.html');
            }
            
            // For other requests, return a generic offline response
            return new Response('Offline', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain'
              })
            });
          });
      })
  );
});

// Determine if a request should be cached dynamically
function shouldCacheRequest(request) {
  const url = new URL(request.url);
  
  // Cache API responses that match our patterns
  if (API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
    return true;
  }
  
  // Cache images
  if (request.destination === 'image') {
    return true;
  }
  
  // Cache fonts
  if (request.destination === 'font') {
    return true;
  }
  
  // Don't cache other requests by default
  return false;
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync', event.tag);
  
  if (event.tag === 'sync-student-choice') {
    event.waitUntil(syncStudentChoice());
  }
  
  if (event.tag === 'sync-admin-config') {
    event.waitUntil(syncAdminConfig());
  }
});

// Sync student choice when back online
async function syncStudentChoice() {
  try {
    // Get pending choices from IndexedDB or localStorage
    const pendingChoices = JSON.parse(localStorage.getItem('pendingChoices') || '[]');
    
    for (const choice of pendingChoices) {
      try {
        const response = await fetch('/api/student/choice', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${choice.token}`
          },
          body: JSON.stringify(choice.data)
        });
        
        if (response.ok) {
          // Remove from pending list
          const updatedPending = pendingChoices.filter(p => p.id !== choice.id);
          localStorage.setItem('pendingChoices', JSON.stringify(updatedPending));
          
          // Notify user
          self.registration.showNotification('Choice Submitted', {
            body: 'Your department choice has been submitted successfully.',
            icon: '/assets/icon-192.png',
            badge: '/assets/icon-192.png'
          });
        }
      } catch (error) {
        console.error('Failed to sync choice:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Sync admin configuration when back online
async function syncAdminConfig() {
  try {
    const pendingConfigs = JSON.parse(localStorage.getItem('pendingConfigs') || '[]');
    
    for (const config of pendingConfigs) {
      try {
        const response = await fetch('/api/admin/config', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.token}`
          },
          body: JSON.stringify(config.data)
        });
        
        if (response.ok) {
          const updatedPending = pendingConfigs.filter(c => c.id !== config.id);
          localStorage.setItem('pendingConfigs', JSON.stringify(updatedPending));
        }
      } catch (error) {
        console.error('Failed to sync config:', error);
      }
    }
  } catch (error) {
    console.error('Config sync failed:', error);
  }
}

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received');
  
  let notificationData = {
    title: 'D-SDAS Notification',
    body: 'You have a new notification',
    icon: '/assets/icon-192.png',
    badge: '/assets/icon-192.png',
    data: {
      url: '/'
    }
  };
  
  if (event.data) {
    try {
      notificationData = { ...notificationData, ...event.data.json() };
    } catch (error) {
      console.error('Error parsing push data:', error);
    }
  }
  
  event.waitUntil(
    self.registration.showNotification(notificationData.title, notificationData)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked');
  
  event.notification.close();
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Check if there's already a window/tab open with the target URL
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        
        // If no existing window/tab, open a new one
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Message handling from main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CACHE_URLS') {
    event.waitUntil(
      caches.open(DYNAMIC_CACHE)
        .then((cache) => {
          return cache.addAll(event.data.urls);
        })
    );
  }
});

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
  console.log('Service Worker: Periodic sync', event.tag);
  
  if (event.tag === 'sync-data') {
    event.waitUntil(syncApplicationData());
  }
});

// Sync application data periodically
async function syncApplicationData() {
  try {
    // Sync critical data when app is in background
    const response = await fetch('/api/sync', {
      method: 'GET',
      headers: {
        'Cache-Control': 'no-cache'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      
      // Cache updated data
      const cache = await caches.open(DYNAMIC_CACHE);
      await cache.put('/api/sync', new Response(JSON.stringify(data)));
      
      console.log('Service Worker: Data synced successfully');
    }
  } catch (error) {
    console.error('Service Worker: Periodic sync failed', error);
  }
}