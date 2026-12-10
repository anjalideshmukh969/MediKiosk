# MediKiosk: AI-Powered Patient Case-Taking Software

Smart India Hackathon 2026 | Problem Statement **SIH26047** | Ministry of Ayush

MediKiosk is a web platform for hospital OPDs. Before meeting the doctor, a patient answers history questions by voice or touch and uploads old reports. Software reads the documents and flags emergency symptoms, and the system generates a structured summary that the doctor reviews and edits.

> **Disclaimer:** This is a student prototype. It does not diagnose or prescribe. All summaries are drafts for a doctor to review. Use only fake or sample data, never real patient records.

## Problem

- Doctors in busy OPDs get only 2-5 minutes per patient, so history-taking is rushed.
- AYUSH (Ayurveda) history is much longer than normal intake.
- Patient records are scattered across handwritten papers.
- There is no easy patient-facing tool that feeds structured history into the ABDM ecosystem.

## Features

- Patient and doctor login with role-based access (JWT in an httpOnly cookie)
- Consent before any data is captured (and withdrawal later)
- Mock ABHA login with OTP (built to swap in the real ABDM sandbox)
- History interview in English and Hindi, by touch or browser voice input
- Upload of prescriptions and reports, with OCR and medicine extraction
- Emergency (red-flag) detection: our own rules plus the AI service
- Doctor dashboard with urgent patients first
- Structured summary: the AI draft is kept, the doctor edits and approves their own version
- FHIR-style JSON export (mock ABDM)

## Architecture

```
Patient / Doctor
      |
React + Tailwind (client)          port 5173
      |  /api (cookie login)
Node.js + Express API (server)     port 5000  <---->  MongoDB, uploads/
      |
      |  X-AI-KEY header, timeouts, fallbacks
Python FastAPI AI service          port 8000  (AI/ML Engineer)
  - OCR, red-flag model, medicine extractor, summary, speech
```

The browser talks **only** to the Node server. Every third-party key stays on the server side.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19 (Vite), Tailwind CSS 4, react-router, react-i18next, axios |
| Backend | Node.js 22+, Express 5, JWT, bcrypt, Joi, multer, helmet, express-rate-limit |
| Database | MongoDB (Mongoose) |
| AI service | Python, FastAPI (see `docs/ai-integration.md`) |
| ML and OCR | scikit-learn, spaCy, Tesseract, Whisper, an LLM API |
| Integration | ABDM sandbox (mock for now), FHIR-style JSON |

## Folder structure

```
medikiosk/
  client/        React frontend
  server/        Node + Express backend
  ai-service/    FastAPI service and ML code
  docs/          api-contract.md, ai-integration.md, project-structure.md, interview-qa.md
  README.md
```

The full file-by-file layout is in [`docs/project-structure.md`](docs/project-structure.md).

## Getting started

**Prerequisites**
- Node.js **22.12 or newer** (check with `node -v`)
- A MongoDB Atlas account (free tier) or a local MongoDB
- Chrome or Edge, if you want to try voice input

### 1. Clone

```bash
git clone <your-repo-url>
cd medikiosk
```

### 2. Backend

```bash
cd server
cp .env.example .env        # Windows: copy .env.example .env
# open .env and fill in MONGO_URI and JWT_SECRET (see the table below)
npm install
npm run seed                # creates the demo doctor and patient
npm run dev
```
Open `http://localhost:5000/api/health`. It should show `{"status":"ok"}`.

Generate a `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Frontend (new terminal)

```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. No `.env` is needed in development, because Vite forwards `/api` to port 5000.

### 4. AI service (optional at first)

The server works without it: `AI_MOCK=true` returns sample answers. When the AI service is ready, follow [`docs/ai-integration.md`](docs/ai-integration.md).

## Environment variables

`server/.env` (never commit it):

| Variable | Needed | Meaning |
|---|---|---|
| `PORT` | no | Server port (default 5000) |
| `NODE_ENV` | no | `development` or `production` |
| `CLIENT_URL` | **yes** | Frontend address, must match exactly: `http://localhost:5173` |
| `MONGO_URI` | **yes** | MongoDB connection string |
| `JWT_SECRET` | **yes** | At least 32 characters. The server refuses to start otherwise. |
| `AI_MOCK` | no | `true` = sample AI answers, no AI service needed |
| `AI_SERVICE_URL` | when `AI_MOCK=false` | For example `http://localhost:8000` |
| `AI_SERVICE_KEY` | when `AI_MOCK=false` | Shared secret, same value in `ai-service/.env` |
| `ABHA_MOCK` | no | `true` = fake ABHA OTP (always `123456`) |

`client/.env` (only for a deployed build): `VITE_API_URL` is the full API URL. It is public, so never put a secret in it.

## Demo accounts (fake, created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Doctor | `doctor@demo.test` | `DemoDoctor123` |
| Patient | `patient@demo.test` | `DemoPatient123` |

The seed script refuses to run when `NODE_ENV=production`.

## Demo walkthrough

1. Log in as the patient. Give consent, link ABHA (demo OTP is `123456`).
2. Answer the interview. Answer "Yes" to chest pain to trigger the emergency hint.
3. Upload any JPG, PNG or PDF. With `AI_MOCK=true` you get a sample OCR result.
4. Submit. The patient is told to inform the staff because a red flag was found.
5. Log out, log in as the doctor. The urgent patient is at the top.
6. Open the patient, edit the summary, approve it, and export the FHIR file.

## API endpoints

Base path `/api`. Login is a cookie, set by login and register. Errors look like `{ "message": "..." }`, and validation errors also include an `errors` list.

### Auth
| Method | Path | Who | What it does |
|---|---|---|---|
| POST | `/auth/register` | anyone | Creates a **patient** account |
| POST | `/auth/login` | anyone | Logs in (patient or doctor), sets the cookie |
| POST | `/auth/logout` | anyone | Clears the cookie |
| GET | `/auth/me` | logged in | Returns the current user |

### Consent
| Method | Path | Who | What it does |
|---|---|---|---|
| POST | `/consent` | patient | Records consent |
| POST | `/consent/withdraw` | patient | Withdraws consent |
| GET | `/consent` | patient | Returns consent status |

### ABHA (mock)
| Method | Path | Who | What it does |
|---|---|---|---|
| POST | `/abha/send-otp` | patient (consent needed) | Sends an OTP for a 14-digit ABHA number |
| POST | `/abha/verify-otp` | patient (consent needed) | Verifies the OTP and links the ABHA |
| GET | `/abha` | patient (consent needed) | Returns the linked ABHA |

### Interview
| Method | Path | Who | What it does |
|---|---|---|---|
| GET | `/interview/questions?lang=en` | patient | Returns the questions (`en` or `hi`) |
| POST | `/interview` | patient (consent needed) | Starts a session with age and gender |
| PUT | `/interview/:id/answer` | patient (consent needed) | Saves or changes one answer |
| POST | `/interview/:id/submit` | patient (consent needed) | Runs red flags and summary, marks the session submitted |
| GET | `/interview/mine` | patient | Lists the patient's own sessions |

### Documents (reports)
| Method | Path | Who | What it does |
|---|---|---|---|
| POST | `/documents` | patient (consent needed) | Uploads a report (form-data: `file`, optional `sessionId`) and runs OCR |
| GET | `/documents` | patient | Lists the patient's reports |
| GET | `/documents/:id` | patient (own) or doctor | Returns one report and its medicines |
| GET | `/documents/:id/file` | patient (own) or doctor | Returns the file itself |
| POST | `/documents/:id/retry-ocr` | patient | Retries a failed OCR |

### Summary and doctor
| Method | Path | Who | What it does |
|---|---|---|---|
| GET | `/summary/:sessionId` | patient | Status, and the summary **only after the doctor approves** |
| GET | `/doctor/patients?urgency=&page=&limit=` | doctor | Submitted sessions, urgent first |
| GET | `/doctor/sessions/:id` | doctor | Answers, red flags, reports, summary |
| PUT | `/doctor/summary/:sessionId` | doctor | Saves the doctor's edited summary |
| POST | `/doctor/summary/:sessionId/approve` | doctor | Approves the summary (it becomes final) |
| GET | `/fhir/:sessionId` | doctor | Downloads FHIR-style JSON |
| GET | `/health` | anyone | Server health check |

## Security in this project

- Passwords are hashed with bcrypt (cost 12). Role is forced to `patient` at register, so nobody can create a doctor account.
- Login token is a JWT (HS256, 1 hour) in an **httpOnly** cookie, so page scripts cannot read it. `secure` is on in production, `sameSite=lax`.
- Every input is validated with Joi, and unknown fields are rejected (blocks mass assignment and NoSQL injection objects).
- Role checks run on the server for every protected route. The frontend's route guard is only for a better experience.
- Rate limiting: 300 requests per 15 minutes per IP overall, 10 failed login or register attempts per 15 minutes, 5 OTP requests per 10 minutes.
- Uploads: JPG, PNG or PDF only, max 10 MB, saved under random names in a folder that is **not** served publicly. Files are opened only through a protected route that checks ownership.
- `helmet` security headers, CORS limited to `CLIENT_URL`, JSON body limit of 100 KB, one error handler that hides internal details in production.
- No secret is ever sent to the browser. Third-party keys live only on the server.

## Limitations (be upfront about these)

- **ABHA and ABDM are mocked.** The real sandbox needs registration and approval. Only `server/src/services/abhaService.js` changes when you connect it.
- **Rate-limit counters and pending OTPs are kept in memory.** That is fine for one server. With several servers you would move them to Redis.
- **Any doctor can see every submitted patient.** A real system would restrict doctors to their own patients or department.
- **No refresh tokens, account lockout or email verification.** The token lasts one hour, then the user logs in again.
- **Upload type is checked by the declared file type**, not by reading the file's contents.
- **Questions and Hindi translations need review** by a doctor or Hindi speaker before real use.
- **Doctor screens are English only.** Patient screens have English and Hindi.
- **Voice input uses the browser's speech recognition** (Chrome or Edge). It is not Whisper.
- **No automated test files are included yet.**
- Not a medical device. It does not diagnose, and every summary is a draft for a doctor.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Missing in server/.env: ...` | Fill in the listed variables in `server/.env` |
| MongoDB connection hangs or times out | In Atlas, open Network Access and allow your IP address |
| `Route GET /health not found` | The URL is `/api/health` |
| Login works but you are logged out on refresh | `CLIENT_URL` in `server/.env` must be exactly `http://localhost:5173` |
| `403 Please give consent first` | Complete the consent step as the patient |
| `429 Too many requests` | You hit a rate limit. Wait, or restart the server (the counters are in memory). |
| Voice button says it is not supported | Use Chrome or Edge on `localhost` or HTTPS |
| Upload is rejected | Only JPG, PNG or PDF up to 10 MB |
| Summary says "AI draft is not available" | AI service is down or the key is wrong, see `docs/ai-integration.md` |

## Project status

- [x] Project setup and API contract
- [x] Authentication and roles
- [x] Consent and mock ABHA login
- [x] Interview module (English and Hindi, touch and browser voice)
- [x] Document upload and OCR call (mock OCR until the AI service is ready)
- [ ] ML models (red-flag, medicine extractor, Prakriti): AI/ML Engineer
- [x] Red-flag rules and AI call with fallbacks
- [x] Doctor dashboard and summary editing
- [x] FHIR export (mock ABDM)
- [ ] Real AI service connected
- [ ] Real ABDM sandbox connected
- [ ] Automated tests, Docker and deployment

## Team

| Role | Owns |
|---|---|
| Full-Stack Developer | `client/` and `server/` |
| AI / ML Engineer | `ai-service/` and the ML models |