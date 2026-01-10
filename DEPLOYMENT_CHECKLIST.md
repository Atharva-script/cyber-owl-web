# 🚀 Quick Deployment Checklist

Use this checklist to ensure you've completed all steps for deployment.

## ☁️ Database Setup
- [ ] Created MongoDB Atlas account
- [ ] Created free cluster
- [ ] Added database user with password
- [ ] Whitelisted all IP addresses (0.0.0.0/0)
- [ ] Copied connection string
- [ ] Tested connection string locally

## 📦 GitHub Setup
- [ ] Created GitHub repository
- [ ] Pushed code to GitHub
- [ ] Verified all files are committed
- [ ] Checked .gitignore excludes .env files

## 🖥️ Backend Deployment (Render)
- [ ] Created Render account
- [ ] Created new Web Service
- [ ] Connected GitHub repository
- [ ] Set root directory to `server`
- [ ] Set build command: `npm install`
- [ ] Set start command: `npm start`
- [ ] Added all environment variables:
  - [ ] NODE_ENV=production
  - [ ] PORT=5000
  - [ ] MONGO_URI
  - [ ] JWT_SECRET
  - [ ] GOOGLE_CLIENT_ID
  - [ ] GOOGLE_CLIENT_SECRET
  - [ ] EMAIL_USERNAME
  - [ ] EMAIL_PASSWORD
  - [ ] FROM_NAME
  - [ ] FROM_EMAIL
  - [ ] FRONTEND_URL (your Vercel URL)
- [ ] Deployment successful
- [ ] Copied backend URL
- [ ] Tested health endpoint: `https://your-backend.onrender.com/health`

## 🌐 Frontend Deployment (Vercel)
- [ ] Created Vercel account
- [ ] Imported GitHub repository
- [ ] Set framework preset to Vite
- [ ] Added environment variable:
  - [ ] VITE_API_URL (your Render backend URL)
- [ ] Deployment successful
- [ ] Copied frontend URL
- [ ] Tested website loads

## 🔐 Google OAuth Update
- [ ] Opened Google Cloud Console
- [ ] Added Vercel URL to Authorized JavaScript origins
- [ ] Added Vercel URL to Authorized redirect URIs
- [ ] Saved changes

## 🔧 Final Configuration
- [ ] Updated backend CORS with frontend URL
- [ ] Committed and pushed CORS changes
- [ ] Verified automatic redeployment on Render
- [ ] Updated reset password URLs in auth.js (if needed)

## ✅ Testing
- [ ] Homepage loads correctly
- [ ] All navigation links work
- [ ] Login with email/password works
- [ ] Google Sign-In works
- [ ] Signup creates new account
- [ ] Forgot password sends email
- [ ] Dashboard loads after login
- [ ] All features work as expected
- [ ] Mobile responsive design works
- [ ] No console errors

## 📝 Post-Deployment
- [ ] Updated README.md with live URL
- [ ] Documented any deployment-specific notes
- [ ] Set up monitoring (optional)
- [ ] Configured custom domain (optional)

---

## 🎉 Deployment Complete!

**Frontend**: https://your-project.vercel.app  
**Backend**: https://your-backend.onrender.com

---

## 📌 Important Notes

### First Request Delay
- Render free tier spins down after 15 minutes of inactivity
- First request may take 30-60 seconds to wake up
- Consider upgrading to paid tier for production apps

### Monitoring
- Check Render logs regularly for errors
- Monitor Vercel analytics for traffic
- Set up MongoDB Atlas alerts for database issues

### Updates
- Push to GitHub `main` branch to trigger automatic deployments
- Both Vercel and Render will auto-deploy
- Test in development before pushing to main

---

**Need help?** Check DEPLOYMENT.md for detailed instructions.
