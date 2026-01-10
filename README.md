# Cyber Owl

**Cyber Owl** is an advanced AI-powered system designed to detect and mitigate online toxicity. It leverages state-of-the-art Natural Language Processing (NLP) to identify harmful content, hate speech, and harassment in real-time, providing a safer digital environment for everyone.

---

## 📸 Screenshots

### Home Page
![Home Page](./public/assets/screenshot-home.png)

### Features
![Features Page](./public/assets/screenshot-features.png)

### Documentation
![Documentation Page](./public/assets/screenshot-docs.png)

### About
![About Page](./public/assets/screenshot-about.png)

### Login
![Login Page](./public/assets/screenshot-login.png)

---

## 🚀 Key Features

*   **Real-Time Toxicity Detection**: Instantly analyzes text to flag toxic comments and hate speech.
*   **Interactive Dashboard**: A comprehensive monitoring dashboard with live updates and visual traffic analysis.
*   **Smart Alerts system**: Immediate notifications for flagged content.
*   **Multi-Language Support**: Fully localized interface supporting multiple languages (English, Hindi, Marathi, German, Spanish, etc.).
*   **Secure Authentication**: Robust user authentication including Google Sign-In integration.
*   **Dark & Light Mode**: A beautiful, responsive UI with seamless theme switching and glassmorphism design.
*   **Release Notes System**: Integrated version history and update tracking.

## 🛠️ Technology Stack

### Frontend
*   **React** (v18)
*   **Vite** - Next Generation Frontend Tooling
*   **Framer Motion** - Production-ready animation library
*   **React Router** - Dynamic Client-side routing
*   **Context API** - For state management (Auth, Theme, Language)
*   **CSS Modules & Variables** - Modern styling architecture

### Backend
*   **Node.js & Express** - Scalable server architecture
*   **MongoDB** - NoSQL database for flexible data storage
*   **Mongoose** - Elegant object modeling for Node.js
*   **JWT** - JSON Web Tokens for secure authentication

## 📦 Installation & Setup

### Prerequisites
*   Node.js (v14 or higher)
*   MongoDB installed and running locally or a cloud connection string.

### Steps

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/cyber-owl.git
    cd cyber-owl
    ```

2.  **Install Frontend Dependencies**
    ```bash
    npm install
    ```

3.  **Install Backend Dependencies**
    ```bash
    cd server
    npm install
    cd ..
    ```

4.  **Environment Configuration**
    Create a `.env` file in the `server` directory with the following variables:
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    GOOGLE_CLIENT_ID=your_google_client_id
    ```

5.  **Run the Application**
    *   **Frontend**:
        ```bash
        npm run dev
        ```
    *   **Backend**:
        ```bash
        cd server
        npm start
        ```

## 📂 Project Structure

```
cyber-owl/
├── public/              # Static assets (favicons, manifest)
├── server/              # Backend Express application
│   ├── models/          # Database schemas (User.js, etc.)
│   ├── routes/          # API endpoints (auth.js, etc.)
│   └── index.js         # Server entry point
├── src/                 # Frontend React application
│   ├── assets/          # Project assets (images, svgs)
│   ├── components/      # Reusable UI components
│   ├── context/         # Global state (Auth, Theme, Language)
│   ├── layouts/         # Layout components (MainLayout)
│   ├── pages/           # Page views (Home, Login, About, etc.)
│   ├── App.jsx          # Main App component
│   └── main.jsx         # Entry point
└── README.md            # Project documentation
```

## 👥 Contributors

*   **M. Saqlain Naik** - Backend & AI/ML Developer
*   **Musayyab Mulla** - Web Developer
*   **Atharva Wagh** - Backend & App Frontend Developer
*   **Mohd Rafe** - Web Developer

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
