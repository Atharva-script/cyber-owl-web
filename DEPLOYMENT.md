# 🚀 Cyber Owl Deployment Guide

This guide will help you deploy your Cyber Owl application to the cloud using **Vercel** (Frontend) and **Render** (Backend).

---

## 📋 Prerequisites

Before deploying, ensure you have:
- ✅ GitHub account
- ✅ Vercel account (sign up at [vercel.com](https://vercel.com))
- ✅ Render account (sign up at [render.com](https://render.com))
- ✅ MongoDB Atlas account (sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas))

---

## 🗄️ Step 1: Setup MongoDB Atlas (Database)

1. **Create a Free Cluster**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Click "Build a Database" → Choose "Free" tier (M0)
   - Select a cloud provider and region (choose closest to your users)
   - Click "Create Cluster"

2. **Configure Database Access**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Create a username and password (save these!)
   - Set privileges to "Read and write to any database"

3. **Configure Network Access**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Confirm

4. **Get Connection String**
   - Go to "Database" → Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/`)
   - Replace `<password>` with your actual password
   - Add database name: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/cyber-owl?retryWrites=true&w=majority`

---

## 📤 Step 2: Push Code to GitHub

1. **Initialize Git Repository** (if not already done)
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Ready for deployment"
   ```

2. **Create GitHub Repository**
   - Go to [github.com](https://github.com) and create a new repository
   - Name it `cyber-owl-web` (or your preferred name)
   - Don't initialize with README (you already have one)

3. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/cyber-owl-web.git
   git branch -M main
   git push -u origin main
   ```

---

## 🖥️ Step 3: Deploy Backend to Render

1. **Go to Render Dashboard**
   - Visit [dashboard.render.com](https://dashboard.render.com)
   - Click "New +" → "Web Service"

2. **Connect GitHub Repository**
   - Connect your GitHub account if not already connected
   - Select your `cyber-owl-web` repository

3. **Configure Web Service**
   - **Name**: `cyber-owl-backend`
   - **Region**: Choose closest to your users
   - **Branch**: `main`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

4. **Add Environment Variables**
   Click "Advanced" → "Add Environment Variable" and add these:
   
   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` |
   | `MONGO_URI` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | A random secure string (generate one: `openssl rand -base64 32`) |
   | `GOOGLE_CLIENT_ID` | Your Google OAuth Client ID |
   | `GOOGLE_CLIENT_SECRET` | Your Google OAuth Client Secret |
   | `EMAIL_SERVICE` | `gmail` |
   | `EMAIL_USERNAME` | Your Gmail address |
   | `EMAIL_PASSWORD` | Your Gmail app password |
   | `FROM_NAME` | `Cyber Owl` |
   | `FROM_EMAIL` | Your Gmail address |

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete (5-10 minutes)
   - Copy your backend URL (e.g., `https://cyber-owl-backend.onrender.com`)

---

## 🌐 Step 4: Deploy Frontend to Vercel

1. **Update Frontend API URL**
   - Create a `.env.production` file in the root directory:
   ```bash
   VITE_API_URL=https://cyber-owl-backend.onrender.com
   ```
   - Commit and push this change:
   ```bash
   git add .env.production
   git commit -m "Add production API URL"
   git push
   ```

2. **Go to Vercel Dashboard**
   - Visit [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "Add New..." → "Project"

3. **Import GitHub Repository**
   - Connect your GitHub account if not already connected
   - Select your `cyber-owl-web` repository
   - Click "Import"

4. **Configure Project**
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as is)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. **Add Environment Variables**
   - Click "Environment Variables"
   - Add: `VITE_API_URL` = `https://cyber-owl-backend.onrender.com`
   - (Replace with your actual Render backend URL)

6. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete (2-5 minutes)
   - Your site will be live at `https://your-project-name.vercel.app`

---

## 🔧 Step 5: Update CORS Settings

After deployment, update your backend CORS settings:

1. **Edit `server/index.js`**
   - Update the CORS configuration to allow your Vercel domain:
   ```javascript
   const corsOptions = {
       origin: [
           'http://localhost:5173',
           'https://your-project-name.vercel.app'  // Add your Vercel URL
       ],
       credentials: true
   };
   app.use(cors(corsOptions));
   ```

2. **Commit and Push**
   ```bash
   git add server/index.js
   git commit -m "Update CORS for production"
   git push
   ```
   - Render will automatically redeploy

---

## 🔐 Step 6: Update Google OAuth Settings

1. **Go to Google Cloud Console**
   - Visit [console.cloud.google.com](https://console.cloud.google.com)
   - Select your project

2. **Update Authorized Origins**
   - Go to "APIs & Services" → "Credentials"
   - Click on your OAuth 2.0 Client ID
   - Under "Authorized JavaScript origins", add:
     - `https://your-project-name.vercel.app`
   
3. **Update Authorized Redirect URIs**
   - Add:
     - `https://your-project-name.vercel.app`
     - `https://your-project-name.vercel.app/login`

4. **Save Changes**

---

## ✅ Step 7: Test Your Deployment

1. **Visit Your Site**
   - Go to `https://your-project-name.vercel.app`
   - Test all features:
     - ✅ Homepage loads
     - ✅ Login/Signup works
     - ✅ Google Sign-In works
     - ✅ Dashboard loads
     - ✅ All pages navigate correctly

2. **Check Backend Health**
   - Visit `https://cyber-owl-backend.onrender.com/api/health` (if you have a health endpoint)
   - Or check Render logs for any errors

---

## 🎉 Your Website is Live!

**Frontend URL**: `https://your-project-name.vercel.app`  
**Backend URL**: `https://cyber-owl-backend.onrender.com`

---

## 📝 Important Notes

### Free Tier Limitations:
- **Render Free Tier**: 
  - Spins down after 15 minutes of inactivity
  - First request after spin-down takes 30-60 seconds
  - 750 hours/month free

- **Vercel Free Tier**:
  - 100 GB bandwidth/month
  - Unlimited deployments
  - Automatic HTTPS

- **MongoDB Atlas Free Tier**:
  - 512 MB storage
  - Shared RAM
  - Perfect for development/small projects

### Automatic Deployments:
- Both Vercel and Render support automatic deployments
- Every push to `main` branch will trigger a new deployment
- You can disable this in the settings if needed

### Custom Domain (Optional):
- Both Vercel and Render support custom domains
- You can add your own domain in the project settings
- Free SSL certificates included

---

## 🐛 Troubleshooting

### Backend Issues:
- Check Render logs: Dashboard → Your Service → Logs
- Verify all environment variables are set correctly
- Ensure MongoDB Atlas IP whitelist includes 0.0.0.0/0

### Frontend Issues:
- Check Vercel deployment logs
- Verify `VITE_API_URL` is set correctly
- Check browser console for errors

### CORS Errors:
- Ensure backend CORS includes your Vercel URL
- Check that credentials are enabled

### Google Login Issues:
- Verify authorized origins in Google Cloud Console
- Check that Client ID matches in environment variables

---

## 🔄 Making Updates

To update your deployed application:

1. Make changes locally
2. Test thoroughly
3. Commit changes: `git add . && git commit -m "Your message"`
4. Push to GitHub: `git push`
5. Vercel and Render will automatically deploy the updates

---

## 📞 Support

If you encounter issues:
- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Render Docs**: [render.com/docs](https://render.com/docs)
- **MongoDB Atlas Docs**: [docs.atlas.mongodb.com](https://docs.atlas.mongodb.com)

---

**Good luck with your deployment! 🚀**
