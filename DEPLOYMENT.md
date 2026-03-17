# Cyber Owl Vercel Deployment Guide (Web Dashboard Method)

This guide details how to deploy your Cyber Owl project using the Vercel Website (Dashboard), without using the CLI.

## 1. Prerequisites
- **GitHub Repository**: Push your code to a GitHub repository.
- **Vercel Account**: [Log in to Vercel](https://vercel.com/login).
- **MongoDB Atlas URI**: Your database connection string.

## 2. Connect & Import Project

1.  Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** button (top right) and select **"Project"**.
3.  **Import Git Repository**:
    - Select **GitHub** (or your git provider).
    - Find your repo specific to this project and click **Import**.

## 3. Configure Project

You will see a "Configure Project" screen. Verify/Enter the following:

-   **Framework Preset**: Select **Vite** (It should auto-detect, but verify).
-   **Root Directory**: Click "Edit" and ensure it points to `cyber-owl-web` (or `./` if that's the root of the repo).
-   **Build & Output Settings**:
    -   Build Command: `npm run build` (or `vite build`)
    -   Output Directory: `dist`
    -   Install Command: `npm install`
    *(Auto-detection usually gets these right)*

## 4. Environment Variables (Critical)

Expand the **Environment Variables** section and add the following keys one by one:

| Key | Value |
| :--- | :--- |
| `MONGO_URI` | Your MongoDB Connection String |
| `JWT_SECRET` | Your Secret Key (e.g., a long random string) |
| `FRONTEND_URL` | Your Production URL (you'll get this after deploy, e.g. `https://your-app.vercel.app`) |
| `NODE_ENV` | `production` |

*Note: For `FRONTEND_URL`, you can add a placeholder first, deploy, then update it and redeploy.*

## 5. Deploy

1.  Click **Deploy**.
2.  Wait for the build to complete.
3.  Once finished, you will see a "Congratulations!" screen with your live URL.

## 6. Custom Domain Setup

1.  Go to your Project Dashboard on Vercel.
2.  Click on the **Settings** tab.
3.  Select **Domains** from the left sidebar.
4.  Enter your custom domain (e.g., `yourdomain.com`) in the input box and click **Add**.
5.  **Configure DNS**:
    -   Vercel will show you the required **A Record** (IP address) and **CNAME Record**.
    -   Log in to your Domain Registrar (Godaddy, Namecheap, etc.).
    -   Add these records to your domain's DNS settings.
    -   Wait for the "Invalid Configuration" error to resolve (it can take minutes to hours).

## 7. Troubleshooting

-   **404 on API calls?**
    -   Check if `server/index.js` routes are correct (I fixed them for you).
    -   Ensure `vercel.json` exists in the root.
-   **Database Error?**
    -   Check your `MONGO_URI` in Environment Variables.
    -   Check "Function Logs" in the Deployment tab.
