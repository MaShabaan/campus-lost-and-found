   - `npm start`
# Campus Lost & Found

## Live Demo
- Frontend: https://campus-lost-and-found-in5b.vercel.app
- Backend: https://miniature-goldfish-wp6p7jxq7p5cvvqv-5000.app.github.dev (Note: backend is running on Codespace for demo purposes)
- Database: MongoDB Atlas

## Features
- User Authentication (Register, Login, Profile, Change Password).
- Role-based access (Student, Staff, Admin Manager).
- Items CRUD (Report, Edit, Delete, View).
- Claims workflow (Student submits claim, Staff reviews, verifies, and marks as returned).
- Image Upload (Multer).
- Block/Unblock student accounts.

## Setup Instructions (Local)
1. Clone the repository: `git clone https://github.com/MaShabaan/campus-lost-and-found.git`
2. **Backend**:
   - `cd server`
   - `npm install`
   - Create `.env` file with `MONGO_URI`, `PORT`, `JWT_SECRET`.
   - `npm run dev`
3. **Frontend**:
   - `cd client`
   - `npm install`
   - Create `.env` file with `REACT_APP_API_URL=http://localhost:5000`.
   - `npm start`