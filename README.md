# 🏝️ TourThaiHub

ระบบจองทัวร์ท่องเที่ยวในประเทศไทย พัฒนาด้วย **Monorepo Architecture**

---

## 📋 สารบัญ

- [🚀 เริ่มต้นใช้งาน (Getting Started)](#-เริ่มต้นใช้งาน-getting-started)
- [🏗️ โครงสร้างโปรเจกต์ (Architecture)](#️-โครงสร้างโปรเจกต์-architecture)
- [🌿 Git Workflow](#-git-workflow)
- [📝 Commit Convention](#-commit-convention)

---

## 🚀 เริ่มต้นใช้งาน (Getting Started)

### ⚙️ Prerequisites

ก่อนเริ่มต้น ตรวจสอบว่ามีโปรแกรมเหล่านี้ติดตั้งแล้ว:

| โปรแกรม | เวอร์ชันขั้นต่ำ | ตรวจสอบด้วย     |
| ------- | --------------- | --------------- |
| Node.js | 18.x            | `node -v`       |
| npm     | 9.x             | `npm -v`        |
| Git     | 2.x             | `git --version` |

### 📥 Step 1: Clone Repository

```bash
git clone https://github.com/YOUR_ORG/tourthaihub.git
cd tourthaihub
```

### 📦 Step 2: Install Dependencies

```bash
npm install
```

> ติดตั้ง dependencies ของทั้ง backend, frontend และ packages พร้อมกัน

### 🔐 Step 3: Setup Environment Variables

#### Backend (`backend/.env`)

```bash
cd backend
cp .env.example .env
```

แก้ไขไฟล์ `backend/.env`:

```env
DATABASE_URL="mysql://user:password@localhost:3306/tourthaihub"
JWT_SECRET="your-secret-key"
PORT=8000
```

#### Frontend (`frontend/.env.local`)

```bash
cd ../frontend
cp .env.example .env.local
```

แก้ไขไฟล์ `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 🗄️ Step 4: Setup Database

```bash
cd backend
npx prisma generate
npx prisma db push
```

> สร้าง Prisma Client และ sync schema กับ database

### ▶️ Step 5: Run Development Server

```bash
# จาก root directory
npm run dev
```

| Service     | URL                   |
| ----------- | --------------------- |
| Frontend    | http://localhost:3010 |
| Backend API | http://localhost:8000 |

---

## 🛠️ เทคโนโลยีและไลบรารีที่ใช้ (Technologies & Libraries)

### 🖥️ Backend (NestJS)

- **Framework:** [NestJS](https://nestjs.com/) (Modular Architecture)
- **Language:** TypeScript
- **Database ORM:** [Prisma](https://www.prisma.io/) (MySQL)
- **Authentication:**
  - `passport`, `passport-jwt` (Strategy Pattern)
  - `bcrypt` (Password Hashing)
  - `jsonwebtoken` (JWT Generation)
- **Validation:** `class-validator`, `class-transformer` (DTO Validation)
- **Security:** `helmet` (HTTP Headers)
- **Logging:** `morgan` (HTTP Request Logger)
- **File Upload:** `multer`

### 🎨 Frontend (Next.js)

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
- **Styling:** [TailwindCSS](https://tailwindcss.com/)
- **UI Components:** [ShadCN UI](https://ui.shadcn.com/) (Radix UI + CVA)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Data Fetching:** [React Query](https://tanstack.com/query/v5) (`@tanstack/react-query`)
- **Forms & Validation:**
  - [React Hook Form](https://react-hook-form.com/)
  - [Zod](https://zod.dev/) (Schema Validation)
- **Utilities:**
  - `clsx`, `tailwind-merge` (Class Management)
  - `lucide-react` (Icons)
  - `react-hot-toast` (Notifications)

---

## 🏗️ โครงสร้างโปรเจกต์ (Architecture)

```
tourthaihub/
├── 📁 backend/          # Express.js Backend API
├── 📁 frontend/         # Next.js Frontend App
├── � packages/         # Shared Packages
├── 📄 package.json      # Root Monorepo Config
└── 📄 README.md
```

---

### 📁 Backend (`/backend`)

Express.js API Server พร้อม Prisma ORM

```
backend/
├── 📁 prisma/
│   └── schema.prisma      # Database Schema
├── 📁 src/
│   ├── 📁 modules/        # Feature Modules (แบ่งตาม Domain)
│   │   ├── 📁 auth/       # 🔐 Authentication Module
│   │   │   ├── auth.controller.ts   # จัดการ HTTP requests
│   │   │   ├── auth.service.ts      # Business logic
│   │   │   ├── auth.routes.ts       # Route definitions
│   │   │   ├── auth.dto.ts          # Data Transfer Objects
│   │   │   └── auth.types.ts        # TypeScript types
│   │   ├── 📁 tours/      # 🏝️ Tours Module
│   │   │   └── (โครงสร้างเดียวกัน)
│   │   └── 📁 users/      # 👤 Users Module
│   │       └── (โครงสร้างเดียวกัน)
│   ├── 📁 shared/         # Shared Utilities
│   │   ├── 📁 middleware/  # Custom Middlewares
│   │   ├── 📁 utils/       # Helper Functions
│   │   └── 📁 types/       # Shared Types
│   ├── app.ts             # Express App Setup
│   └── server.ts          # Server Entry Point
├── 📁 uploads/            # Uploaded Files
├── .env                   # Environment Variables (ไม่ upload)
└── .env.example           # Environment Template
```

#### 📐 Module Pattern

แต่ละ Module มี 5 ไฟล์หลัก:

| ไฟล์              | หน้าที่                             |
| ----------------- | ----------------------------------- |
| `*.controller.ts` | รับ Request, ส่ง Response           |
| `*.service.ts`    | Business Logic, Database Operations |
| `*.routes.ts`     | กำหนด API Endpoints                 |
| `*.dto.ts`        | Validation Schema (Zod)             |
| `*.types.ts`      | TypeScript Interfaces               |

---

### 📁 Frontend (`/frontend`)

Next.js 14 App Router พร้อม TailwindCSS

```
frontend/
├── 📁 public/             # Static Files (images, icons)
├── 📁 src/
│   ├── 📁 app/            # 🛣️ App Router (Routes)
│   │   ├── 📁 (app)/      # Protected Routes (ต้อง login)
│   │   │   ├── 📁 profile/    # หน้า Profile
│   │   │   └── layout.tsx     # Layout สำหรับ protected pages
│   │   ├── 📁 (auth)/     # Auth Routes
│   │   │   ├── 📁 login/      # หน้า Login
│   │   │   └── 📁 register/   # หน้า Register
│   │   ├── 📁 (public)/   # Public Routes (ไม่ต้อง login)
│   │   │   ├── 📁 tours/      # หน้ารายการทัวร์
│   │   │   ├── 📁 about/      # หน้าเกี่ยวกับเรา
│   │   │   └── 📁 contact/    # หน้าติดต่อเรา
│   │   ├── 📁 admin/      # 👑 Admin Dashboard
│   │   │   ├── 📁 tours/      # จัดการทัวร์
│   │   │   └── layout.tsx     # Admin Layout
│   │   ├── layout.tsx     # Root Layout
│   │   ├── page.tsx       # Homepage
│   │   └── globals.css    # Global Styles
│   ├── 📁 components/     # 🧩 React Components
│   │   ├── 📁 features/   # Feature-specific Components
│   │   │   ├── 📁 auth/       # Auth Components (LoginForm, etc.)
│   │   │   ├── 📁 tours/      # Tour Components
│   │   │   └── 📁 booking/    # Booking Components
│   │   ├── 📁 layout/     # Layout Components
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── 📁 ui/         # Reusable UI Components
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       └── modal.tsx
│   ├── 📁 hooks/          # 🪝 Custom Hooks
│   │   └── useUser.ts         # User State Hook
│   ├── 📁 lib/            # 📚 Utilities
│   │   ├── api.ts             # API Client
│   │   └── utils.ts           # Helper Functions
│   ├── 📁 stores/         # 🏪 State Management (Zustand)
│   │   └── authStore.ts       # Auth State
│   └── 📁 types/          # 📝 TypeScript Types
│       └── index.ts
├── tailwind.config.ts     # TailwindCSS Config
└── next.config.js         # Next.js Config
```

#### 📐 Route Groups

| Group      | Path                           | คำอธิบาย                 |
| ---------- | ------------------------------ | ------------------------ |
| `(public)` | `/tours`, `/about`, `/contact` | หน้าสาธารณะ ใครก็เข้าได้ |
| `(auth)`   | `/login`, `/register`          | หน้า Authentication      |
| `(app)`    | `/profile`                     | หน้าที่ต้อง Login ก่อน   |
| `admin`    | `/admin/*`                     | Admin Dashboard เท่านั้น |

---

### 📁 Packages (`/packages`)

Shared code ระหว่าง Backend และ Frontend

```
packages/
└── 📁 types/         # Shared TypeScript Types
    ├── user.ts           # User Types
    ├── tour.ts           # Tour Types
    ├── booking.ts        # Booking Types
    └── index.ts          # Export All
```

---

## 🌿 Git Workflow

### ⚠️ กฎสำคัญ

> [!CAUTION]
> **ห้าม Push หรือ Merge เข้า `main` โดยตรง!**
>
> Branch `main` สงวนไว้สำหรับ **Project Manager (PM)** เท่านั้น

### 📊 Branch Strategy

```
main                    # 🔒 Production-ready (PM Only)
├── feature/xxx         # ✨ สร้างฟีเจอร์ใหม่
├── fix/xxx             # 🐛 แก้ Bug
├── improve/xxx         # 🔧 ปรับปรุง/Refactor
└── docs/xxx            # 📝 แก้ไข Documentation
```

### 🔄 Development Flow

```mermaid
graph LR
    A[สร้าง Branch] --> B[เขียนโค้ด]
    B --> C[Commit]
    C --> D[Push]
    D --> E[Create PR]
    E --> F[Code Review]
    F --> G[PM Merge]
```

### 📝 ขั้นตอนการทำงาน

#### 1️⃣ สร้าง Branch ใหม่

```bash
# อัพเดท main ก่อนเสมอ
git checkout main
git pull origin main

# สร้าง branch ใหม่
git checkout -b feature/ชื่อ-ฟีเจอร์

# ตัวอย่าง
git checkout -b feature/tour-booking
git checkout -b fix/login-error
git checkout -b improve/api-performance
```

#### 2️⃣ ทำงานและ Commit

```bash
# ตรวจสอบสถานะไฟล์ที่แก้ไข
git status

# เพิ่มไฟล์เฉพาะที่เกี่ยวข้องกับฟีเจอร์นี้
git add path/to/file1 path/to/file2

# หรือถ้าต้องการเพิ่มทั้งหมด
git add .

# Commit ตาม Convention (ดูหัวข้อถัดไป)
git commit -m "feat(tours): add booking functionality"
```

#### 🔄 การจัดการหลายฟีเจอร์พร้อมกัน (Splitting Features / Using Stash)

หากคุณเขียนโค้ดหลายๆ ฟีเจอร์ปนกัน และต้องการแยก Commit หรือแยก Branch ให้เป็นระเบียบแบบมืออาชีพ:

```bash
# 1. บันทึกงานทั้งหมดไว้ชั่วคราว (Stash)
# รวมถึงไฟล์ที่เพิ่งสร้างใหม่ (Untracked)
git stash save --include-untracked "WIP: auth and dashboard updates"

# 2. กลับไปเริ่มต้นที่ main หรือ branch หลัก
git checkout main
git pull origin main

# 3. สร้าง Branch แรก สำหรับฟีเจอร์ A
git checkout -b feature/auth-updates

# 4. ดึงไฟล์ที่ stash กลับมา โดยไม่ลบ stash ทิ้ง (apply)
git stash apply

# 5. ทยอย Add เฉพาะไฟล์ของฟีเจอร์ Auth
git add backend/src/modules/auth/ frontend/src/components/features/auth/
git commit -m "feat(auth): complete login flow"

# 6. ลบการแก้ไขไฟล์อื่นๆ ใน working directory ที่ไม่เกี่ยวทิ้ง (เพื่อไปทำ Branch อื่นต่อ)
git reset --hard HEAD
# หากมี Untracked files ให้ลบด้วย git clean -fd

# 7. ทำแบบเดียวกันกับฟีเจอร์ B
git checkout main
git checkout -b feature/dashboard-updates
git stash apply
git add frontend/src/app/admin/dashboard/
git commit -m "feat(admin): build admin dashboard UI"
git reset --hard HEAD

# 8. เมื่อจัดการครบแล้ว ค่อยลบ stash ทิ้ง
git stash drop
```

#### 💥 การแก้ไข Conflict (Merge Conflicts) แบบมืออาชีพ

เมื่อทำงานเป็นทีม อาจเจอสถานการณ์ที่คุณและเพื่อนร่วมทีมแก้ไขไฟล์เดียวกันบรรทัดเดียวกัน:

1. **Pull (หรือ Merge/Rebase) แล้วเกิด Conflict**
   ```bash
   git checkout feature/your-feature
   # ดึงข้อมูลมาอัปเดตและอาจเจอ Conflict
   git pull origin main
   ```
2. **เปิด VS Code และแก้ไขมัน**
   - ค้นหาไฟล์ที่มีปัญหา (`git status` จะขึ้นคำว่า `both modified`)
   - VS Code จะไฮไลท์ **Current Change** (โค้ดของคุณ) และ **Incoming Change** (โค้ดที่ดึงลงมา)
   - เลือก **Accept Current Change**, **Accept Incoming Change**, หรือ **Accept Both Changes** ให้ถูกต้องตาม Logic
3. **ตรวจสอบว่าโปรแกรมรันผ่าน**
   - อย่าเพิ่ง Commit ให้ลอง `npm run dev` และตรวจดูว่าโค้ดที่แก้ Conflict ไปใช้ได้จริง
4. **ทำ Mark as Resolved และ Commit**
   ```bash
   git add file_ที่แก้_conflict_แล้ว
   git commit -m "chore: resolve merge conflicts with main"
   ```

#### 3️⃣ Push ขึ้น Remote

```bash
git push origin feature/tour-booking
```

#### 4️⃣ สร้าง Pull Request (PR)

1. ไปที่ GitHub Repository
2. กด **"Compare & pull request"**
3. เขียนรายละเอียด PR:
   - **Title**: สรุปสิ่งที่ทำ
   - **Description**: อธิบายการเปลี่ยนแปลง
   - **Screenshots**: (ถ้ามี UI เปลี่ยน)
4. Assign Reviewer
5. **รอ PM Review และ Merge**

---

## 📝 Commit Convention

ใช้ [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <description>

[optional body]
```

### 🏷️ Commit Types

| Type       | คำอธิบาย                   | ตัวอย่าง                                  |
| ---------- | -------------------------- | ----------------------------------------- |
| `feat`     | ✨ ฟีเจอร์ใหม่             | `feat(auth): add social login`            |
| `fix`      | 🐛 แก้ Bug                 | `fix(booking): resolve date picker issue` |
| `docs`     | 📝 แก้ Documentation       | `docs: update API documentation`          |
| `style`    | 💄 แก้ Style (CSS, format) | `style(ui): update button colors`         |
| `refactor` | ♻️ Refactor โค้ด           | `refactor(api): optimize query`           |
| `test`     | ✅ เพิ่ม/แก้ Test          | `test(auth): add login tests`             |
| `chore`    | 🔧 งานอื่นๆ                | `chore: update dependencies`              |

### 🎯 Scope ที่ใช้บ่อย

- `auth` - Authentication
- `tours` - Tours Feature
- `booking` - Booking Feature
- `users` - User Management
- `admin` - Admin Dashboard
- `ui` - UI Components
- `api` - API Changes
- `db` - Database Changes

### ✅ ตัวอย่าง Commit Messages

```bash
# ✅ ดี
git commit -m "feat(tours): add search filter by location"
git commit -m "fix(auth): resolve token refresh issue"
git commit -m "refactor(api): extract validation to middleware"
git commit -m "docs: add API endpoint documentation"

# ❌ ไม่ดี
git commit -m "update"
git commit -m "fix bug"
git commit -m "asdfasdf"
```

---

## 🧪 Available Scripts

| Command         | คำอธิบาย                    |
| --------------- | --------------------------- |
| `npm run dev`   | Run ทั้ง Backend + Frontend |
| `npm run build` | Build ทุก packages          |
| `npm run lint`  | Run Linter ทุก packages     |
| `npm run test`  | Run Tests ทุก packages      |

---

## 👥 Team

| Role          | Responsibilities                  |
| ------------- | --------------------------------- |
| **PM**        | Merge PR เข้า `main`, Review Code |
| **Developer** | สร้าง Feature/Fix, Push PR        |

---

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TailwindCSS](https://tailwindcss.com/docs)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

> 💡 **มีปัญหา?** สร้าง Issue หรือถาม PM ได้เลย!

---

## 📝 Development Log (Demo Version 1)

บันทึกการพัฒนาสำหรับการส่งงาน Demo Version 1 (25 คะแนน)

### ✅ Phase 1: Database & Initial Setup

- [x] ออกแบบ Enterprise Schema (User, Tour, Booking, Schedule, Promotion)
- [x] เพิ่ม SQL Check Constraints เพื่อความถูกต้องของข้อมูล
- [x] ตั้งค่า Prisma และ Database Connection
- [x] Seed Data สำหรับ Demo (Admin User & Sample Tours)

### ✅ Phase 2: Tour API (Backend) - Implemented in `feat/tour-api-phase2`

- [x] **Architecture:** Migrated to NestJS Modular Architecture
- [x] **Auth:** Implemented `JWT_SECRET`, `JwtAuthGuard`, `RolesGuard` (RBAC)
- [x] **Tour Module:**
  - `GET /tours` (Public): Fetch active tours with schedules
  - `POST /tours` (Admin Only): Secure creation with DTO Validation
- [x] **Security:** Strict DTO Validation (Class Validator), Soft Delete Filtering

### ✅ Phase 3: Product Gallery (Frontend) - Implemented in `feat/frontend-gallery-phase3`

- [x] **Data Fetching:** Implemented `TourGrid` to fetch data from `GET /tours`
- [x] **UI/UX:** Created `TourCard` with **Emerald Green Theme**
- [x] **Features:**
  - Responsive Grid Layout
  - Loading Skeletons & Error Handling
  - Image Fallback (Placeholders)
  - Price Formatting (THB)

### ⏳ Phase 4: Admin Create Tour (Frontend)

- [ ] ฟอร์มสร้างทัวร์ (ชื่อ, ราคา, รูปภาพ)
- [ ] เชื่อมต่อ API `POST /tours`
- [ ] แจ้งเตือนเมื่อบันทึกสำเร็จ

### ✅ Feature: Public Pages (About & Contact) - Implemented in `feat/add-public-pages`

- [x] **About Us:** Hero Section & Company Story
- [x] **Contact Us:** Contact Form & Information Panel
- [x] **Layout:** Shared Navbar & Footer for public routes

Seed

npx ts-node prisma/seed-bookings-attendees.ts && npx ts-node prisma/seed-phuket-schedules.ts && npx ts-node prisma/seed-regional-tours.ts && npx ts-node prisma/seed.ts
