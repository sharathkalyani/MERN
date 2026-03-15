# 🧠 AI Mental Health Wellness App (MERN Stack)

A full-stack AI powered Mental Health & Wellness web application built using the MERN stack.  
This platform helps users track emotions, receive AI-based mental health support, and get personalized wellness insights.

This project demonstrates full-stack development, AI integration, authentication systems, and production deployment readiness.

---

## 🚀 Live Deployment

Frontend (Vercel):  
https://your-frontend.vercel.app  

Backend (Render / Railway):  
https://your-backend-api.com  

Database: MongoDB Atlas Cloud

---

## 🧩 Features

- Secure Authentication (JWT Login & Signup)
- AI Therapist Chatbot (NLP Based)
- Mood Tracking System
- Emotion Analytics Dashboard
- Anonymous Community Sharing
- Personalized Wellness Suggestions
- Full CRUD Operations
- Responsive Modern UI
- Clean UX Design

---

## 🏗️ Tech Stack

Frontend:
- React.js
- Axios
- React Router DOM
- CSS / Tailwind

Backend:
- Node.js
- Express.js
- MongoDB
- Mongoose

AI Integration:
- OpenAI / Gemini / NLP Model
- Emotion Prediction Logic

Deployment:
- Vercel → Frontend
- Render / Railway → Backend
- MongoDB Atlas → Database

---

## 📁 Project Structure

mental-health-app
│
├── backend
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── middleware
│   ├── config
│   └── server.js
│
├── frontend
│   ├── public
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── context
│   │   ├── utils
│   │   └── App.js
│   └── package.json
│
└── README.md

---

## ⚙️ Environment Variables

Create `.env` inside backend:

PORT=5001  
MONGO_URI=your_mongodb_connection_string  
JWT_SECRET=your_jwt_secret  
AI_API_KEY=your_ai_api_key  

Create `.env` inside frontend:

REACT_APP_API_URL=https://your-backend-url.com  

---

## 💻 Local Development Setup

Clone Repository:

git clone https://github.com/sharathkalyani/MERN.git  
cd MERN/mental-health-app  

Backend Setup:

cd backend  
npm install  
npm run dev  

Backend runs on:  
http://localhost:5001  

Frontend Setup:

cd frontend  
npm install  
npm start  

Frontend runs on:  
http://localhost:3000  

---

## 🚀 Deployment Guide

Frontend Deployment on Vercel:

1. Login to Vercel
2. Import GitHub Repository
3. Configure:
   Root Directory → frontend  
   Framework → React  

4. Add Environment Variable:
   REACT_APP_API_URL = https://your-backend-url  

5. Deploy

Backend Deployment on Render:

1. Create New Web Service
2. Connect GitHub Repo
3. Configure:
   Root Directory → backend  
   Build Command → npm install  
   Start Command → node server.js  

4. Add Environment Variables
5. Deploy

---

## 🧠 AI Module Working

The AI module performs:

- Emotion Sentiment Analysis
- Conversational Therapy Support
- Mood-based Wellness Suggestions
- Mental Behaviour Pattern Detection

This improves digital accessibility to mental health support.

---

## 📊 Future Enhancements

- Face Emotion Detection using ML
- Therapy Appointment Booking
- Real-time Mood Prediction Model
- Mobile App Version
- AI Moderated Community
- Mental Health Progress Reports

---

## 👩‍💻 Author

Kalyani Sharath  

GitHub:  
https://github.com/sharathkalyani  

LinkedIn:  
https://linkedin.com/in/kalyani-sharath  

Portfolio:  
(Add your portfolio link)

---

## 🤝 Contribution

Pull requests are welcome.  
For major changes, open an issue first.

---

## 📜 License

MIT License

---

## ⭐ Important Deployment Notes

- Frontend must be deployed separately on Vercel
- Backend cannot run on Vercel (Node server required)
- Enable CORS in backend
- MongoDB Atlas IP whitelist should allow access
- Ensure API URL points to production backend
- Do not push `.env` files to GitHub
