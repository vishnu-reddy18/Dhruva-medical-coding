# Dhruva Medical Coding

**A distraction-free study platform for medical coding students: course material, practice assessments and hands-on code lookup in one place.**

🔗 **Live:** https://dhruva-medical-coding1.onrender.com  
> Hosted on a free tier, so the first load may take up to a minute while the server wakes up.  
> **Demo Student Login:** `demo_student` / `Demo@1234` *(read-only test account)*

![Student DashBoard](docs/student-dashboard.jpeg)

![Admin DashBoard](docs/admin-dashboard.jpeg)

![Resources for Students](docs/resources.jpeg)

## Why I built it

Medical coding students lose time hopping between WhatsApp groups, drive links, previous-year question papers and code lookup sites. Dhruva puts everything behind one login so students can focus on learning instead of searching.

The platform is deployed and in active use by students.

## Features

### For students
- **Course materials:** read PDFs and learning resources inside the platform in a built-in viewer
- **Assessment links:** quick access to practice tests and knowledge checks for concept building
- **Medical coding practice:** a dedicated link to code resources (ICD-10 and others) for hands-on learning
- **Secure accounts:** personal login, with a forced password change on first sign-in

### For admins
- **User management:** create, edit, deactivate, delete and reset passwords for students
- **Content management:** upload materials, reorder them, and manage standalone resource links
- **Login history:** see when students log in, with IP, browser and device
- **Dashboard:** overview stats, recent users and recent activity

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, Axios, react-pdf |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL with Prisma ORM |
| Storage | Supabase Storage (signed upload URLs, resumable uploads via tus) |
| Auth | JWT with separate admin and student roles, bcrypt password hashing |

## Architecture

```
client/   React + Vite single-page app (student and admin interfaces)
server/   Express REST API (/api/v1) organized by feature module
  src/modules/   auth, users, admin, materials, resource-links, dashboard
  prisma/        schema and migrations
```

Each backend module follows a `routes → controller → service` structure.

## Getting started

### Prerequisites
- Node.js 18+
- A PostgreSQL database
- A Supabase project (for file storage)

### 1. Clone
```bash
git clone https://github.com/vishnu-reddy18/Dhruva-medical-coding.git
cd Dhruva-medical-coding
```

### 2. Backend
```bash
cd server
npm install
```
Create `server/.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/dhruva
JWT_SECRET=use-a-long-random-string
FRONTEND_URL=http://localhost:5173
PORT=5000
SUPABASE_URL=your-supabase-project-url
SUPABASE_SECRET_KEY=your-supabase-service-key
ADMIN_USERNAME=admin
ADMIN_PASSWORD=choose-a-strong-password
```
```bash
npx prisma migrate dev
npm run seed      # creates the first admin account
npm run dev
```

### 3. Frontend
```bash
cd client
npm install
```
Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
```bash
npm run dev
```

> Never commit `.env` files. They are already listed in `.gitignore`.

## Roadmap

- [ ] Rate limiting and failed-login tracking
- [ ] Request validation with Zod
- [ ] Automated tests for auth and role checks
- [ ] Student progress tracking
- [ ] Built-in practice quizzes

## Author

**Vishnu Reddy** ([@vishnu-reddy18](https://github.com/vishnu-reddy18))
