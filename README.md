# 🦜 Parrot (formerly NHCE Marketplace)

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Node.js](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgresql-4169e1?style=for-the-badge&logo=postgresql&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-black?style=for-the-badge&logo=socket.io&badgeColor=010101)

A secure, student-exclusive campus e-commerce platform for New Horizon College of Engineering (NHCE). Parrot enables students to securely buy, sell, and participate in live auctions and group buys, fostering a trusted campus economy.

## ✨ Core Features

*   **🆔 OCR ID Auto-Verify:** Frictionless and secure onboarding. Scans uploaded NHCE student ID cards using the OCR.space API to automatically verify student identity and extract details.
*   **🏢 Dept-Wise Silos:** A tailored shopping experience. The product feed automatically prioritizes listings from the user's specific department (CSE, ECE, ME, etc.) while still allowing campus-wide discovery.
*   **🔨 Real-Time Live Auctions & Chat:** Real-time WebSockets powered by Socket.io. Experience the thrill of live countdowns, instant bid updates, and multi-member product chat rooms for seamless negotiation.
*   **👥 Group-Buy Discounts:** Collaborate to save! Users can join product-specific "Group Buys". Once the member threshold is met, it unlocks automated discounts and instantly notifies all participants via SMS and Email.
*   **⭐ Trust Review System:** A multi-layered reputation engine. Calculates seller trust scores heavily weighted by reviews from *Verified* students to ensure a safe peer-to-peer ecosystem.

## 🛠️ Tech Stack

**Frontend**
*   **Framework:** React.js (Vite)
*   **Routing:** React Router DOM
*   **Styling:** Custom CSS (Modular Design)

**Backend**
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Real-Time Engine:** Socket.io
*   **ORM:** Prisma
*   **Database:** PostgreSQL

**3rd-Party Integrations & Services**
*   **Cloudinary:** Cloud-based image upload and storage.
*   **OCR.space:** College ID text extraction and validation.
*   **Twilio:** SMS notifications for live auctions and group buys.
*   **Nodemailer:** Email fallback notifications.

## 🔐 Environment Variables

Ensure the following variables are set in their respective `.env` files. **Do not commit your API keys!** You can copy the provided `.env.example` files to get started.

### Backend (`backend/.env`)

| Variable | Description |
| :--- | :--- |
| `PORT` | Backend server port (e.g., `5000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for signing authentication tokens |
| `OCR_API_KEY` | OCR.space API Key |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Product Environment Name |
| `CLOUDINARY_API_KEY` | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token |
| `TWILIO_PHONE_NUMBER` | Twilio Phone Number (with country code) |
| `EMAIL_USER` | SMTP Email Address (e.g., Gmail) |
| `EMAIL_PASS` | SMTP Email Password / App Password |

### Frontend (`frontend/.env`)

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | **Important:** Point to the backend API (e.g., `http://localhost:5000/api`) |
| `VITE_SOCKET_URL` | **Important:** Point to the backend Socket IO (e.g., `http://localhost:5000`) |

## 🚀 Step-by-Step Local Setup Guide

Follow these completely foolproof steps to get Parrot running on your local machine.

**1. Clone the repository**
```bash
git clone https://github.com/Tushar-Projects/Vibeaholics.git
cd Vibeaholics/nhce-marketplace
```

**2. Install Dependencies**
Open two terminal windows (one for the backend, one for the frontend).
```bash
# Terminal 1 - Backend
cd backend
npm install

# Terminal 2 - Frontend
cd frontend
npm install
```

**3. Set up Environment Variables**
Copy the `.env.example` files to `.env` in both the `backend` and `frontend` directories and fill in your actual credentials as outlined above. Ensure your PostgreSQL server is running.

**4. Set up the Database (PostgreSQL)**
Sync the Prisma schema with your database.
```bash
# In the backend directory
npx prisma db push
```

**5. Seed the Database**
Populate the database with mock users, products, active auctions, and group buys.
```bash
# In the backend directory
npm run db:seed
```

**6. Start the Development Servers**
Start both servers concurrently.
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Visit `http://localhost:5173` in your browser!

## 🧪 Testing/Demo Credentials

Use these seeded mock users to immediately test the platform's features (buying, selling, bidding, and group buys):

| Email | Password | Details |
| :--- | :--- | :--- |
| `arjun@nhce.edu` | `Test@1234` | CSE Department, **Verified ✅** |
| `priya@nhce.edu` | `Test@1234` | ISE Department, **Verified ✅** |
| `rohan@nhce.edu` | `Test@1234` | ECE Department, Unverified ⚠️ |

## 📁 Folder Structure

```text
nhce-marketplace/
├── backend/                  # Express.js + Prisma server
│   ├── prisma/               # Schema and Seed script
│   ├── src/
│   │   ├── controllers/      # Route controllers (Auth, Product, Review)
│   │   ├── middleware/       # JWT Auth and Multer uploads
│   │   ├── routes/           # Express routers
│   │   ├── services/         # 3rd Party Integrations (OCR, Cloudinary, SMS)
│   │   ├── sockets/          # Socket.io handlers (Auctions, Chat)
│   │   └── server.js         # Entry point
│   ├── package.json
│   └── .env
└── frontend/                 # React (Vite) client
    ├── src/
    │   ├── api/              # Axios instance configuration
    │   ├── components/       # Reusable UI (Navbar, GroupBuyWidget, etc.)
    │   ├── context/          # React Context (Auth, Socket)
    │   ├── hooks/            # Custom React Hooks
    │   ├── pages/            # Page Views (Feed, Detail, Checkout, Sell)
    │   ├── App.jsx           # Main Router
    │   └── index.css         # Global Styles
    ├── package.json
    └── .env
```
