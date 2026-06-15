# AI-Powered Smart Classroom Analytics and Student Performance Monitoring System

## Tech Stack
- **Frontend:** React.js, Tailwind CSS, Recharts, Axios, React Router DOM
- **Backend:** Node.js, Express.js, MongoDB Atlas, JWT, bcrypt, Nodemailer
- **Analytics:** Python, FastAPI, Pandas, NumPy, Scikit-Learn
- **Storage:** Cloudinary
- **Reports:** PDFKit, ExcelJS
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas

## Project Structure
```
smart-classroom-analytics/
├── backend/           # Node.js REST API
├── frontend/          # React.js Dashboard
├── analytics-service/ # Python ML Microservice
└── README.md
```

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- MongoDB Atlas account
- Cloudinary account
- Gmail account (for SMTP OTP)

### 2. Environment Variables

#### Backend (`backend/.env`)
Create `.env` inside `/backend`:
```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-classroom?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long
JWT_EXPIRE=7d

# Gmail SMTP (Use App Password, not regular password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Python Service
ANALYTICS_SERVICE_URL=http://localhost:8000
```

#### Frontend (`frontend/.env`)
Create `.env` inside `/frontend`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ANALYTICS_URL=http://localhost:8000
```

### 3. Commands to Run (Open 3 Terminals)

#### Terminal 1 - Backend
```bash
cd backend
npm install
npm run dev
# Server runs on http://localhost:5000
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

#### Terminal 3 - Python Analytics
```bash
cd analytics-service
pip install -r requirements.txt
python app.py
# Service runs on http://localhost:8000
```

### 4. How to Get API Keys

| Service | How to Get |
|---------|-----------|
| **MongoDB Atlas** | Create cluster at mongodb.com -> Database -> Connect -> Drivers -> Node.js -> Copy URI |
| **Cloudinary** | cloudinary.com -> Dashboard -> Copy Cloud Name, API Key, API Secret |
| **Gmail SMTP** | Google Account -> Security -> 2-Step Verification -> App Passwords -> Generate |
| **JWT Secret** | Generate: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |

### 5. First Time Setup
1. Register an **Admin** user via `/register` (select role: admin)
2. Register **Teachers** and **Students**
3. Admin creates **Classes** via API or MongoDB directly
4. Teachers mark attendance and create assignments
5. View analytics dashboard

### 6. Deployment

#### Backend to Render
1. Push code to GitHub
2. Create Web Service on Render
3. Add Environment Variables
4. Build: `npm install` | Start: `node server.js`

#### Frontend to Vercel
1. Push `frontend/` to GitHub
2. Import to Vercel
3. Set Environment Variables
4. Build: `npm run build` | Output: `build`

#### Analytics to Render/Railway
1. Push `analytics-service/` to GitHub
2. Create Python Web Service
3. Start: `uvicorn app:app --host 0.0.0.0 --port 8000`

## Features
- JWT Authentication with Role-Based Access Control
- OTP Email Verification via Gmail SMTP
- Attendance Management (Mark, View, Reports)
- Assignment Creation, Submission & Grading
- Performance Analytics & Weak Student Detection (AI)
- PDF Report Generation
- Interactive Charts (Recharts)
- AI-Powered Risk Prediction (Python + Scikit-Learn)
- Cloudinary File Upload Support
- Mobile Responsive UI (Tailwind CSS)

## Modules
1. Authentication & Authorization
2. Student Management
3. Teacher Management
4. Attendance Management
5. Assignment Management
6. Analytics Dashboard
7. Report Generation
8. AI-Based Performance Prediction

## Authors
Final Year Project - Smart Classroom Analytics
