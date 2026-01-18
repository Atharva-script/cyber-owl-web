# Deployment Guide for Cyber Owl

## 🌐 Domain: http://cyberowl1.online

This guide explains how to deploy your Cyber Owl application to your domain.

---

## 📦 Production Build

The production build has been configured and optimized with:
- **Minification** using Terser
- **Code splitting** for better load performance
- **Chunk optimization** for React, Framer Motion, and Google OAuth
- **Environment variables** pointing to your domain

---

## 🚀 Deployment Options

### Option 1: Deploy to VPS/Dedicated Server (Recommended)

If you have a VPS or dedicated server for `cyberowl1.online`:

#### **Frontend Deployment:**

1. **Build the frontend:**
   ```bash
   npm run build
   ```
   This creates a `dist` folder with optimized static files.

2. **Upload to server:**
   - Upload the contents of the `dist` folder to your web server's public directory (usually `/var/www/html` or `/usr/share/nginx/html`)
   - Or use FTP/SFTP to transfer files

3. **Configure web server:**
   
   **For Nginx:**
   ```nginx
   server {
       listen 80;
       server_name cyberowl1.online www.cyberowl1.online;
       
       root /var/www/html;
       index index.html;
       
       # Frontend routing
       location / {
           try_files $uri $uri/ /index.html;
       }
       
       # Backend API proxy
       location /api/ {
           proxy_pass http://localhost:5000/;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   **For Apache (.htaccess):**
   ```apache
   <IfModule mod_rewrite.c>
       RewriteEngine On
       RewriteBase /
       
       # API proxy
       RewriteRule ^api/(.*)$ http://localhost:5000/$1 [P,L]
       
       # Frontend routing
       RewriteRule ^index\.html$ - [L]
       RewriteCond %{REQUEST_FILENAME} !-f
       RewriteCond %{REQUEST_FILENAME} !-d
       RewriteRule . /index.html [L]
   </IfModule>
   ```

#### **Backend Deployment:**

1. **Upload server files:**
   - Upload the entire `server` folder to your server

2. **Install dependencies:**
   ```bash
   cd server
   npm install --production
   ```

3. **Configure environment variables:**
   - Create/update `server/.env` with your production values:
   ```env
   PORT=5000
   MONGO_URI=your_production_mongodb_uri
   JWT_SECRET=your_secure_jwt_secret
   GOOGLE_CLIENT_ID=556551277432-kppbd04131apjsotsslom9ie9rgukupp.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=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
   EMAIL_SERVICE=gmail
   EMAIL_USERNAME=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   FROM_NAME=Cyber Owl
   FROM_EMAIL=your_email@gmail.com
   ```

4. **Run with PM2 (Process Manager):**
   ```bash
   npm install -g pm2
   pm2 start index.js --name "cyber-owl-backend"
   pm2 save
   pm2 startup
   ```

---

### Option 2: Deploy to Cloud Platforms

#### **Frontend - Netlify/Vercel:**

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify:**
   - Install Netlify CLI: `npm install -g netlify-cli`
   - Run: `netlify deploy --prod --dir=dist`
   - Configure custom domain in Netlify dashboard

3. **Or deploy to Vercel:**
   - Install Vercel CLI: `npm install -g vercel`
   - Run: `vercel --prod`
   - Configure custom domain in Vercel dashboard

#### **Backend - Railway/Render/Heroku:**

1. **Railway.app:**
   - Connect your GitHub repository
   - Railway auto-detects the Node.js app in the `server` folder
   - Add environment variables in Railway dashboard
   - Update `.env.production` with: `VITE_API_URL=https://your-app.railway.app/api`

2. **Render.com:**
   - Create a new Web Service
   - Connect GitHub repository
   - Set build command: `cd server && npm install`
   - Set start command: `cd server && npm start`
   - Add environment variables
   - Update `.env.production` with: `VITE_API_URL=https://your-app.onrender.com/api`

---

### Option 3: Docker Deployment

Use the provided Docker configuration (if available) or create:

**Dockerfile (frontend):**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm install -g serve
CMD ["serve", "-s", "dist", "-l", "80"]
```

**Dockerfile (backend):**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --production
COPY server/ ./
CMD ["node", "index.js"]
```

---

## 🔒 SSL/HTTPS Setup (Important!)

For production, always use HTTPS:

1. **Using Certbot (Let's Encrypt) - FREE:**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d cyberowl1.online -d www.cyberowl1.online
   ```

2. **Or use Cloudflare:**
   - Point your domain DNS to Cloudflare
   - Enable SSL in Cloudflare dashboard
   - Automatic HTTPS with free SSL certificate

---

## 📋 Pre-Deployment Checklist

- [ ] Build created successfully (`npm run build`)
- [ ] `.env.production` configured with correct API URL
- [ ] Backend `.env` configured with production database
- [ ] MongoDB database accessible from server
- [ ] Google OAuth credentials updated for production domain
- [ ] CORS configured in backend for your domain
- [ ] SSL certificate installed
- [ ] DNS records pointing to your server
- [ ] Firewall rules configured (ports 80, 443, 5000)

---

## 🛠️ Backend CORS Configuration

Make sure your backend allows requests from your domain. Update `server/index.js`:

```javascript
const cors = require('cors');

app.use(cors({
  origin: ['http://cyberowl1.online', 'https://cyberowl1.online', 'http://www.cyberowl1.online', 'https://www.cyberowl1.online'],
  credentials: true
}));
```

---

## 📊 Monitoring

After deployment, monitor:
- Server logs: `pm2 logs cyber-owl-backend`
- Application errors in browser console
- API endpoint health: `http://cyberowl1.online/api/health`
- MongoDB connection status

---

## 🔄 Updates

To update your deployment:

1. **Pull latest changes**
2. **Rebuild frontend:** `npm run build`
3. **Upload new `dist` folder**
4. **Restart backend:** `pm2 restart cyber-owl-backend`

---

## 📞 Support

For deployment issues:
- Check server logs
- Verify environment variables
- Test API endpoints independently
- Check CORS configuration
- Verify MongoDB connection

---

**Good luck with your deployment! 🚀**
