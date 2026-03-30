# SemPrep

SemPrep is a deployment-ready notes sharing web application for students and teachers. Users can register/login, upload subject-wise PDF notes, and download notes for semester preparation and exams.

## 1) Project Highlights

- Student and Teacher authentication
- JWT-secured backend APIs
- PDF upload with metadata (title, subject, semester, exam type)
- Searchable notes list
- PDF download for authenticated users
- Dark theme UI using Tailwind CSS
- Vercel-ready backend routing

## 2) Tech Stack

### Frontend
- HTML5
- Tailwind CSS (CDN)
- Vanilla JavaScript

### Backend
- Node.js
- Express.js
- Multer (file upload)
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)

### Database
- PostgreSQL
- `BYTEA` storage for uploaded PDFs

### Deployment
- Vercel (Node serverless entry via `api/index.js`)

## 3) Folder Structure

```text
semprep/
├─ api/
│  └─ index.js
├─ public/
│  ├─ css/
│  │  └─ styles.css
│  ├─ js/
│  │  ├─ app.js
│  │  ├─ auth.js
│  │  └─ dashboard.js
│  ├─ index.html
│  └─ dashboard.html
├─ sql/
│  └─ schema.sql
├─ src/
│  ├─ config/
│  │  └─ db.js
│  ├─ controllers/
│  │  ├─ authController.js
│  │  └─ noteController.js
│  ├─ middleware/
│  │  ├─ auth.js
│  │  └─ errorHandler.js
│  ├─ routes/
│  │  ├─ authRoutes.js
│  │  └─ noteRoutes.js
│  └─ utils/
│     └─ validators.js
├─ .env.example
├─ .gitignore
├─ vercel.json
├─ package.json
├─ DOCUMENTATION.txt
├─ documentation.html
└─ README.md
```

## 4) How SemPrep Works

### Authentication Flow
1. User registers with `name`, `email`, `password`, and `role` (`student` or `teacher`).
2. Password is hashed using `bcryptjs`.
3. User logs in and receives a JWT token.
4. Token is stored in browser `localStorage` and sent as `Authorization: Bearer <token>`.

### Notes Flow
1. Authenticated user uploads a PDF with metadata.
2. Backend validates file type (`application/pdf`) and file size limit.
3. File is stored in PostgreSQL as `BYTEA` along with note metadata.
4. Any authenticated user can search and download available notes.

## 5) Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Set values:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/semprep
JWT_SECRET=replace_with_a_strong_secret
```

## 6) Local Setup (Step-by-Step)

### Prerequisites
- Node.js 18+ (recommended 20+)
- PostgreSQL 14+

### Install dependencies

```bash
npm install
```

### Create database

```bash
createdb semprep
```

### Apply schema

```bash
psql -d semprep -f sql/schema.sql
```

### Start app

```bash
npm run dev
```

Open in browser:

```text
http://localhost:3000
```

## 7) API Reference

### Health
- `GET /health`

Response:

```json
{
	"status": "ok",
	"service": "semprep"
}
```

### Auth APIs

#### Register
- `POST /api/auth/register`

Request body:

```json
{
	"name": "John Doe",
	"email": "john@example.com",
	"password": "secret123",
	"role": "student"
}
```

#### Login
- `POST /api/auth/login`

Request body:

```json
{
	"email": "john@example.com",
	"password": "secret123"
}
```

#### Current user profile
- `GET /api/auth/me`
- Header: `Authorization: Bearer <token>`

### Notes APIs

#### List/Search notes
- `GET /api/notes?q=<keyword>&semester=<value>&subject=<value>&examType=<value>`
- Header: `Authorization: Bearer <token>`

#### Upload note (PDF)
- `POST /api/notes/upload`
- Header: `Authorization: Bearer <token>`
- Content-Type: `multipart/form-data`

Form fields:
- `title`
- `subject`
- `semester`
- `examType`
- `pdf` (file)

#### Download note
- `GET /api/notes/:id/download`
- Header: `Authorization: Bearer <token>`

## 8) Database Schema Summary

### `users`
- `id` (PK)
- `name`
- `email` (unique)
- `password_hash`
- `role` (`student` or `teacher`)
- `created_at`

### `notes`
- `id` (PK)
- `title`
- `subject`
- `semester`
- `exam_type`
- `file_name`
- `mime_type`
- `file_data` (`BYTEA`)
- `uploaded_by` (FK → `users.id`)
- `created_at`

## 9) Deployment on Vercel

### Option A: Vercel Dashboard
1. Push project to GitHub.
2. Import repository in Vercel.
3. Add environment variables:
	 - `DATABASE_URL`
	 - `JWT_SECRET`
4. Deploy.

### Option B: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
vercel --prod
```

## 10) Security Notes

- Use a strong `JWT_SECRET` in production.
- Keep `DATABASE_URL` in environment variables only.
- Enforce HTTPS in production.
- Add rate limiting for auth endpoints (recommended improvement).
- Consider antivirus scanning for uploaded PDFs (recommended improvement).

## 11) Troubleshooting

### Error: `DATABASE_URL is not set`
- Ensure `.env` exists and includes `DATABASE_URL`.
- Ensure `api/index.js` loads environment variables before DB imports.

### Error: `password authentication failed for user "postgres"`
- Fix username/password in `DATABASE_URL`.
- Validate local PostgreSQL user credentials.

### `npm start` from wrong folder fails
- Run commands from `semprep` root folder:

```bash
cd /Users/mohankaruparthi/Developer/Projects/Codex_test/semprep
npm start
```

## 12) Scripts

- `npm run dev` → starts app with nodemon for development
- `npm start` → starts app with Node

## 13) Additional Docs

- Text documentation: `DOCUMENTATION.txt`
- HTML documentation: `documentation.html`

---

Built as an Infosys-style, modular, deployment-ready MVP for academic note sharing.
