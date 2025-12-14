# D-SDAS Deployment Guide

This guide covers deploying the Dynamic Student Department Allocation System frontend.

## 🚀 Quick Deployment

### Static Hosting (Recommended)

**Netlify:**
1. Connect your Git repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `/`
4. Deploy automatically on push

**Vercel:**
1. Import project from Git
2. Framework preset: Other
3. Build command: `npm run build`
4. Output directory: `/`

**GitHub Pages:**
1. Push code to GitHub repository
2. Go to Settings > Pages
3. Select source branch (main/master)
4. Site will be available at `https://username.github.io/repository-name`

### Traditional Web Server

**Apache (.htaccess):**
```apache
# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache static assets
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
</IfModule>

# Security headers
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>

# Redirect HTTP to HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

**Nginx:**
```nginx
server {
    listen 80;
    server_name dsdas.haramaya.edu.et;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name dsdas.haramaya.edu.et;
    
    # SSL configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    root /var/www/dsdas;
    index index.html;
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Cache static assets
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";
    
    # Handle client-side routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy (if backend is separate)
    location /api/ {
        proxy_pass http://backend-server:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🔧 Configuration

### Environment-Specific Settings

**Production:**
```javascript
// In js/main.js or config file
const config = {
    apiBaseUrl: 'https://api.dsdas.haramaya.edu.et',
    environment: 'production',
    enableServiceWorker: true,
    enableAnalytics: true
};
```

**Staging:**
```javascript
const config = {
    apiBaseUrl: 'https://staging-api.dsdas.haramaya.edu.et',
    environment: 'staging',
    enableServiceWorker: false,
    enableAnalytics: false
};
```

### API Integration

Update API endpoints in each JavaScript module:

```javascript
// js/auth.js
this.apiBaseUrl = 'https://api.dsdas.haramaya.edu.et/api';

// js/dashboard.js
this.apiBaseUrl = 'https://api.dsdas.haramaya.edu.et/api';

// js/admin-*.js
this.apiBaseUrl = 'https://api.dsdas.haramaya.edu.et/api/admin';
```

## 🔒 Security Checklist

- [ ] **HTTPS enabled** - SSL certificate installed
- [ ] **Security headers** - CSP, HSTS, X-Frame-Options
- [ ] **Input validation** - All forms validate input
- [ ] **Authentication** - Secure token handling
- [ ] **API endpoints** - CORS properly configured
- [ ] **File uploads** - Size and type restrictions
- [ ] **Error handling** - No sensitive data in errors
- [ ] **Audit logging** - Admin actions logged

## 📊 Performance Optimization

### Build Optimization
```bash
# Install dependencies
npm install

# Build optimized version
npm run build

# Test the build
npm run test
```

### Asset Optimization
- **Images**: Compress and use WebP format
- **CSS**: Minify and combine files
- **JavaScript**: Minify and remove unused code
- **Fonts**: Use system fonts or subset custom fonts

### Caching Strategy
```javascript
// Service Worker cache configuration
const CACHE_STRATEGY = {
    static: 'cache-first',    // HTML, CSS, JS
    api: 'network-first',     // API responses
    images: 'cache-first'     // Images and assets
};
```

## 🌍 CDN Configuration

**CloudFlare:**
1. Add domain to CloudFlare
2. Enable caching for static assets
3. Configure page rules for API routes
4. Enable security features (DDoS protection, WAF)

**AWS CloudFront:**
```json
{
    "Origins": [{
        "DomainName": "dsdas.haramaya.edu.et",
        "OriginPath": "",
        "CustomOriginConfig": {
            "HTTPPort": 443,
            "OriginProtocolPolicy": "https-only"
        }
    }],
    "DefaultCacheBehavior": {
        "TargetOriginId": "dsdas-origin",
        "ViewerProtocolPolicy": "redirect-to-https",
        "CachePolicyId": "managed-caching-optimized"
    }
}
```

## 📱 PWA Deployment

### Service Worker Registration
Ensure service worker is registered in production:

```javascript
// In js/main.js
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js')
        .then(registration => console.log('SW registered'))
        .catch(error => console.log('SW registration failed'));
}
```

### App Store Deployment (Optional)
For native app stores using PWA:
- **Google Play Store**: Use TWA (Trusted Web Activity)
- **Microsoft Store**: Use PWABuilder
- **iOS App Store**: Use Capacitor or Cordova wrapper

## 🔍 Monitoring & Analytics

### Error Monitoring
```javascript
// Add to js/main.js
window.addEventListener('error', (event) => {
    // Send to monitoring service
    fetch('/api/errors', {
        method: 'POST',
        body: JSON.stringify({
            message: event.error.message,
            stack: event.error.stack,
            url: window.location.href,
            timestamp: new Date().toISOString()
        })
    });
});
```

### Performance Monitoring
```javascript
// Monitor Core Web Vitals
import {getCLS, getFID, getFCP, getLCP, getTTFB} from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

## 🧪 Testing in Production

### Smoke Tests
```bash
# Check if site is accessible
curl -I https://dsdas.haramaya.edu.et

# Check API endpoints
curl -I https://api.dsdas.haramaya.edu.et/health

# Run Lighthouse audit
npm run lighthouse
```

### Load Testing
```bash
# Using Apache Bench
ab -n 1000 -c 10 https://dsdas.haramaya.edu.et/

# Using Artillery
artillery quick --count 10 --num 100 https://dsdas.haramaya.edu.et/
```

## 🔄 Deployment Pipeline

### GitHub Actions Example
```yaml
name: Deploy D-SDAS
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Test
        run: npm run test
      - name: Deploy to production
        run: |
          # Your deployment script here
          rsync -avz --delete ./ user@server:/var/www/dsdas/
```

## 📋 Post-Deployment Checklist

- [ ] **Site loads correctly** on all target devices
- [ ] **Authentication works** for both students and admins
- [ ] **Language switching** functions properly
- [ ] **File uploads** work in admin panel
- [ ] **Responsive design** works on mobile devices
- [ ] **PWA features** work (offline, install prompt)
- [ ] **Performance** meets requirements (< 3s load time)
- [ ] **Security** headers are present
- [ ] **Analytics** tracking is working
- [ ] **Error monitoring** is active
- [ ] **Backup** procedures are in place

## 🆘 Troubleshooting

### Common Issues

**CORS Errors:**
- Configure API server to allow frontend domain
- Check preflight OPTIONS requests

**Service Worker Issues:**
- Clear browser cache and reload
- Check browser console for SW errors
- Verify SW file is accessible

**Mobile Performance:**
- Optimize images and assets
- Enable compression
- Use CDN for static assets

**Authentication Problems:**
- Check token expiration handling
- Verify API endpoint URLs
- Test session management

---

For additional support, contact the development team or refer to the main README.md file.