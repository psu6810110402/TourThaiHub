# 🚀 TourThaiHub - Quick Start Guide

## ✅ Infrastructure (Docker)

The database, Redis, and S3 (LocalStack) are now running!

```bash
# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Services:**
- 🗄️ **MySQL**: `localhost:3306`
- 📊 **Redis**: `localhost:6379`
- ☁️ **S3 (LocalStack)**: `http://localhost:4566`

---

## 🛠️ Development Servers

### Terminal 1: Backend
```bash
cd backend
npm install  # First time only
npx prisma migrate deploy  # First time only
npx prisma db seed  # First time only (seeds test data)
npm run dev
```

Backend runs at: `http://localhost:8000`
API Docs: `http://localhost:8000/api/docs`

### Terminal 2: Frontend
```bash
cd frontend
npm install  # First time only
npm run dev
```

Frontend runs at: `http://localhost:3010`

---

## 📊 Database Management

### View/Edit Data
```bash
cd backend
npx prisma studio
# Opens at http://localhost:5555
```

### Reset Database
```bash
cd backend
npx prisma migrate reset  # Warning: deletes all data
npx prisma db seed  # Reseed test data
```

### Run Migrations
```bash
cd backend
npx prisma migrate deploy
```

---

## 🔧 Common Issues

### "Connection refused" to database?
Make sure Docker is running:
```bash
docker-compose up -d
docker-compose ps
```

### TypeScript Errors?
Make sure dependencies are installed:
```bash
npm install --workspaces
```

### Database locked?
```bash
cd backend
npx prisma migrate reset
```

---

## 📦 Project Structure

```
TourThaiHub/
├── backend/          # NestJS API
├── frontend/         # Next.js web app
├── packages/         # Shared types (@tourthaihub/types)
└── docker-compose.yml  # Infrastructure services
```

---

## ✨ Features

- 🏨 Tour management & booking system
- 💳 Payment integration (Omise)
- 🔐 Authentication (JWT + Google OAuth)
- ⭐ Wishlist & Reviews
- 📸 Image uploads to S3
- 📱 Responsive UI with TypeScript & React

---

Need help? Check the main README.md!
