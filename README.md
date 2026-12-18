# Nerdy Enough – MERN Stack Bookstore Project

![MERN Stack](https://img.shields.io/badge/MERN-Stack-green)
![License](https://img.shields.io/badge/License-MIT-blue)

**Nerdy Enough** is a comprehensive **Full Stack Online Bookstore Website** built using the MERN stack (MongoDB, Express.js, React.js, Node.js). This project demonstrates a production-ready e-commerce application with features like user authentication, product management, cart functionality, and secure payments.

## 🚀 Live Demo

Check out the live application: [https://nerdyenough.vercel.app/home](https://nerdyenough.vercel.app/home)

## 📖 Project Overview

This **Bookstore Project in MERN Stack** is designed to provide a seamless experience for book lovers. It serves as a perfect example of a **React Node MongoDB Bookstore** application, showcasing modern web development practices and a scalable architecture.

## ✨ Features

- **User Authentication**: Secure login and registration using JWT.
- **Product Management**: Browse, search, and filter a vast collection of books.
- **Shopping Cart**: Add to cart, update quantities, and checkout.
- **Payment Integration**: Secure payments via Razorpay.
- **Admin Dashboard**: Manage books, users, and orders.
- **Responsive Design**: Fully optimized for mobile and desktop devices.
- **SEO Optimized**: Meta tags, Open Graph support, and structured data for better ranking.

## 🛠️ Tech Stack

This **Full Stack Bookstore Application** utilizes the following technologies:

- **Frontend**: React.js, Tailwind CSS, Framer Motion, Redux Toolkit, React Router, React Helmet Async
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JSON Web Tokens (JWT)
- **Payment Gateway**: Razorpay

## 📂 Folder Structure

```
nerdy-enough/
├── frontend/          # React frontend application
│   ├── public/        # Static assets (robots.txt, sitemap.xml)
│   ├── src/           # Source code (components, pages, services)
│   └── ...
├── backend/           # Node.js backend API
│   ├── models/        # Mongoose models
│   ├── routes/        # API routes
│   └── ...
└── ...
```

## ⚙️ Development Setup

### Prerequisites

- Node.js (use a current LTS release) and npm
- MongoDB running locally, or a MongoDB Atlas database

### Run locally

1. Clone the repository and enter its folder.
2. Install dependencies in each app:

   ```bash
   cd backend
   npm ci
   cd ../frontend
   npm ci
   ```

3. Configure `backend/.env` and `frontend/.env`. Copy the corresponding
   `.env.example` files as a starting point if needed. Local-development files
   are ignored by Git. The included local backend configuration uses
   `mongodb://127.0.0.1:27017/nerdy-enough`; change `DB` if your database is
   hosted or uses a different name.
4. Start the backend and frontend in separate terminals:

   ```bash
   # Terminal 1
   cd backend
   npm run dev
   ```

   ```bash
   # Terminal 2
   cd frontend
   npm run dev
   ```

   Open the Vite URL printed in the frontend terminal (normally
   `http://localhost:5173`). The frontend connects to `http://localhost:5000`
   by default. You can override that origin with `VITE_API_URL`.

Email OTP, Google sign-in, Razorpay payments, and Gemini chat need their
respective credentials in the environment files. For local email delivery,
configure a Gmail app password in `EMAIL_USER` and `EMAIL_PASS`; SMS is currently
a mock service.

## ☁️ Hosted Development and Deployment

The frontend is configured for Vercel and the backend for Render. Deploy the
`frontend` and `backend` directories as separate services.

### Backend (Render)

- Set the service root directory to `backend`.
- Use `npm ci` as the build command and `npm start` as the start command.
- Add the backend variables from `backend/.env.example` in the Render
  environment settings. Set `NODE_ENV=production`, `DB` to your hosted MongoDB
  URI, and `JWT_SECRET` to a long, unique secret. Render provides `PORT`.
- Add credentials for any integrations you enable. Set `FRONTEND_URL` to the
  deployed frontend origin when using Google authentication.

### Frontend (Vercel)

- Set the project root directory to `frontend`; use `npm run build` as the build
  command and `dist` as the output directory.
- Add the frontend variables from `frontend/.env.example` in Vercel's
  environment settings. Set `VITE_API_URL` to the backend origin (for example,
  `https://your-service.onrender.com`, without `/api` or a trailing slash).
- Set `VITE_GOOGLE_CLIENT_ID` and `VITE_RAZORPAY_KEY_ID` when using those
  integrations. `VITE_` variables are included in browser code; never put
  private keys or secrets in the frontend environment.
- Redeploy after changing frontend environment variables.

## 🤝 Contribution

Contributions are welcome! Please check the [CONTRIBUTING.md](CONTRIBUTING.md) file for guidelines.

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

*Keywords: Bookstore Project in MERN Stack, Full Stack Online Bookstore Website, MERN Bookstore, React Node MongoDB Bookstore, Ecommerce Project*
