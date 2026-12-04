# JobNest — Discover. Apply. Grow.

JobNest is an AI-powered job search and application tracking platform designed to help job seekers discover opportunities, manage applications, and simplify their job search journey.

## 🌟 Features

- **Job Search:** Search for job opportunities based on role, location, experience, and remote preferences.
- **Application Tracking:** Track job applications and manage their progress.
- **AI Job Matching:** Analyze how well your skills match a job description.
- **AI Cover Letter Generator:** Generate personalized cover letters with AI.
- **Resume & Skills Analysis:** Extract relevant skills from job descriptions.
- **Dashboard:** Monitor your job application progress in one place.
- **User Authentication:** Secure signup and login functionality.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### APIs & Services
- JSearch API (RapidAPI)
- Google Gemini API
- MongoDB Atlas
- Render (Backend Deployment)
- Vercel (Frontend Deployment)

## 📁 Project Structure

```text
JobNest/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Mayank-Gupta09/jobnest-web.git
cd jobnest-web
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RAPIDAPI_KEY=your_rapidapi_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## 🚀 Live Demo

**Frontend:** https://jobnest-web-git-main-mayank-430b.vercel.app/

**Backend:** https://jobnest-backend-93ja.onrender.com/

## 🔐 Security

- API keys and sensitive credentials should be stored in environment variables.
- Never commit `.env` files to GitHub.
- Authentication is handled using JSON Web Tokens (JWT).

## 🎯 Project Goal

JobNest aims to make job searching and application management easier by bringing job discovery, AI-powered assistance, and application tracking together in one platform.

---

**JobNest — Discover. Apply. Grow.**
