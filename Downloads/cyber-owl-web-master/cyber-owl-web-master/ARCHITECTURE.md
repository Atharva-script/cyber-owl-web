# Cyber Owl Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    http://cyberowl1.online                      │
│                         (Your Domain)                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ DNS Resolution
                             ▼
                    ┌────────────────────┐
                    │   Your Web Server   │
                    │    (VPS/Cloud)      │
                    └────────┬───────────┘
                             │
                             │
        ┌────────────────────┴────────────────────┐
        │                                          │
        ▼                                          ▼
┌──────────────────┐                     ┌──────────────────────┐
│  Nginx / Apache  │                     │   Node.js Backend    │
│  (Port 80/443)   │                     │     (Port 5000)      │
│                  │                     │                      │
│  Serves:         │◄────Proxy API──────│  Provides:           │
│  - index.html    │     Requests        │  - Authentication    │
│  - CSS files     │                     │  - Toxicity API      │
│  - JS bundles    │                     │  - User Management   │
│  - Images        │                     │  - Email Service     │
│                  │                     │                      │
│  Location:       │                     │  Location:           │
│  /var/www/html/  │                     │  /var/www/server/    │
│                  │                     │                      │
│  Source:         │                     │  Source:             │
│  dist/ folder    │                     │  server/ folder      │
└────────┬─────────┘                     └──────────┬───────────┘
         │                                           │
         │                                           │
         │                                           ▼
         │                                  ┌────────────────────┐
         │                                  │  MongoDB Database  │
         │                                  │                    │
         │                                  │  - User accounts   │
         │                                  │  - Toxicity logs   │
         │                                  │  - Settings        │
         │                                  │                    │
         │                                  │  Cloud: Atlas      │
         │                                  │  or Self-hosted    │
         │                                  └────────────────────┘
         │
         ▼
┌─────────────────────┐
│   User's Browser    │
│                     │
│  React Application  │
│  - Dashboard        │
│  - Login            │
│  - Features         │
│  - About            │
│                     │
│  API Calls to:      │
│  /api/*             │
└─────────────────────┘
```

---

## Request Flow:

### Static Content (HTML, CSS, JS, Images):
```
User Browser → http://cyberowl1.online
              ↓
         Nginx/Apache
              ↓
     Serves files from dist/
              ↓
         Returns to Browser
```

### API Requests:
```
User Browser → http://cyberowl1.online/api/login
              ↓
         Nginx/Apache (Proxy)
              ↓
         localhost:5000 (Node.js)
              ↓
         MongoDB Database
              ↓
         Returns JSON Response
              ↓
         Back to Browser
```

---

## File Organization on Server:

```
Server Filesystem:
├── /var/www/html/              (or /usr/share/nginx/html/)
│   ├── index.html              ← From dist/
│   ├── assets/
│   │   ├── index-*.js          ← Main app bundle
│   │   ├── react-vendor-*.js   ← React libraries
│   │   ├── framer-motion-*.js  ← Animations
│   │   ├── index-*.css         ← Styles
│   │   └── images/
│   ├── logo.png
│   ├── applogo.svg
│   └── .htaccess               ← Apache config
│
├── /var/www/server/            (or /opt/cyber-owl/)
│   ├── index.js                ← Server entry
│   ├── package.json
│   ├── .env                    ← Environment config (create this)
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   └── auth.js
│   ├── scripts/
│   └── utils/
│
└── /etc/nginx/sites-available/ (or Apache config)
    └── cyberowl1.online        ← Web server config
```

---

## Ports Configuration:

| Service | Port | Access | Purpose |
|---------|------|--------|---------|
| Nginx/Apache | 80 | Public | HTTP (redirect to HTTPS) |
| Nginx/Apache | 443 | Public | HTTPS (production traffic) |
| Node.js Backend | 5000 | Internal | API server (proxied) |
| MongoDB | 27017 | Internal/Cloud | Database |

**Note:** Only ports 80 and 443 should be publicly accessible. Port 5000 should be internal-only.

---

## Environment Variables Flow:

### Frontend (.env.production):
```
VITE_API_URL=http://cyberowl1.online/api
         ↓
    Compiled into JS during build
         ↓
    Used by React app to make API calls
```

### Backend (server/.env):
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=...
EMAIL_USERNAME=...
         ↓
    Read by Node.js at runtime
         ↓
    Used for database, auth, email
```

---

## Cloud Deployment Alternative:

```
┌─────────────────────┐
│  Frontend (Netlify) │  ← Upload dist/ folder
│  cyberowl1.online   │
└──────────┬──────────┘
           │
           │ API Calls
           │
           ▼
┌─────────────────────────┐
│  Backend (Railway/Render)│  ← Deploy server/ folder
│  your-app.railway.app   │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  MongoDB Atlas (Cloud)  │
│  Managed Database       │
└─────────────────────────┘
```

**Advantages:**
- ✓ Free tiers available
- ✓ Automatic SSL
- ✓ Auto-scaling
- ✓ Easy deployment
- ✓ CI/CD integration

---

## Security Layers:

```
┌─────────────────────────────────────────┐
│         SSL/TLS (HTTPS)                 │  ← Encrypts all traffic
├─────────────────────────────────────────┤
│         CORS Policy                      │  ← Only allows your domain
├─────────────────────────────────────────┤
│         JWT Authentication               │  ← Secure user sessions
├─────────────────────────────────────────┤
│         Firewall Rules                   │  ← Blocks unauthorized access
├─────────────────────────────────────────┤
│         Environment Variables            │  ← Secrets not in code
├─────────────────────────────────────────┤
│         MongoDB Authentication           │  ← Database security
└─────────────────────────────────────────┘
```

---

## Monitoring & Logs:

```
Frontend Logs:
└── Browser Console (for debugging)

Backend Logs:
├── PM2 Logs: pm2 logs cyber-owl
├── Nginx Logs: /var/log/nginx/
│   ├── access.log
│   └── error.log
└── Application Logs: console output

Database Logs:
└── MongoDB Atlas Dashboard (if using Atlas)
```

---

## Backup Strategy:

```
Regular Backups:
├── MongoDB Database
│   └── Automated backups (if using Atlas)
│   └── Manual: mongodump command
│
├── Backend Code
│   └── Git repository (version control)
│
├── Frontend Build
│   └── Keep dist/ folder or rebuild anytime
│
└── Environment Variables
    └── Secure backup of .env files
```

---

This architecture provides:
- ✓ **Scalability** - Can handle increased traffic
- ✓ **Security** - Multiple layers of protection
- ✓ **Performance** - Optimized builds and caching
- ✓ **Reliability** - Process management with PM2
- ✓ **Maintainability** - Clear separation of concerns
