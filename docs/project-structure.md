# MediKiosk: Project Structure

One main folder, three parts, each with one owner.

| Part | Folder | Owner | Tech |
|---|---|---|---|
| Frontend | `client/` | Full-Stack Developer | React 19, Vite, Tailwind CSS 4, react-router, i18next, axios |
| Backend | `server/` | Full-Stack Developer | Node.js 22, Express 5, MongoDB (Mongoose), JWT, Joi, multer |
| AI / ML | `ai-service/` | AI/ML Engineer | Python, FastAPI, Tesseract, Whisper, scikit-learn, spaCy, LLM API |

> Student prototype. It does not diagnose or prescribe. All AI output is a draft for a doctor to review. Use sample data only.

## 1. Folder structure

```
medikiosk/
  README.md
  .gitignore
  docs/
    api-contract.md          exact request/response for the AI service
    ai-integration.md        how to connect the real AI service
    project-structure.md     this file
    interview-qa.md          interview preparation for this project

  client/                    FRONTEND
    .env.example             only VITE_API_URL (public, never a secret)
    vite.config.js           dev server on 5173 + /api proxy to the backend
    src/
      api/                   axios.js + one small file per feature
      context/               AuthContext.jsx (who is logged in)
      hooks/                 useSpeech.js (browser voice input)
      components/            Navbar, ProtectedRoute, LanguageToggle, QuestionCard,
                             VoiceButton, FileDropzone, RedFlagBadge, SummaryView,
                             Loader, Toast
      pages/
        Home.jsx
        auth/                Login, Register
        patient/             Consent, AbhaLink, Interview, Upload, Status
        doctor/              Dashboard, PatientSummary
      i18n/                  index.js, en.json, hi.json
      App.jsx, main.jsx, index.css

  server/                    BACKEND
    .env.example             all settings (real .env is never committed)
    uploads/                 uploaded reports (git-ignored, never public)
    src/
      config/                db.js, multer.js
      models/                User, Consent, AbhaLink, InterviewSession, Document, Summary
      validators/            Joi rules: auth, abha, interview, summary
      middleware/            auth.js (login + role check), requireConsent.js,
                             validate.js, rateLimit.js, errorHandler.js
      controllers/           auth, consent, abha, interview, document, summary, doctor, fhir
      routes/                one route file per controller
      services/              aiService.js     the ONLY file that calls the AI service
                             abhaService.js   mock now, real sandbox later
                             redFlagRules.js  our own emergency rules (always run)
                             fhirService.js   builds the FHIR-style JSON
      data/                  questions.js     interview questions (English + Hindi)
      seed.js                demo doctor + demo patient
      app.js, server.js

  ai-service/                AI / ML
    main.py
    routers/                 ocr, redflags, summarize, transcribe, prakriti
    services/                ocr_service, whisper_service, llm_service
    ml/                      train_*.py, data/ and models/ (git-ignored)
    requirements.txt, .env.example
```

## 2. Data models (MongoDB)

| Model | Holds |
|---|---|
| User | name, email, password hash, role, phone, language, isActive |
| Consent | user, granted, version, grantedAt, withdrawnAt |
| AbhaLink | user, ABHA number, ABHA address, verifiedAt, mock flag |
| InterviewSession | user, language, age and gender, answers, red flags, urgency, status |
| Document | user, session, stored file name, OCR status, text, medicines |
| Summary | session, AI draft (never overwritten), doctor version, status, approver |

## 3. Main flow

1. Patient registers or logs in, gives consent, links ABHA (mock).
2. Patient answers the interview. Each answer is saved as they go.
3. Patient uploads reports. Each report is sent to the AI service for OCR.
4. On submit, the server runs its own red-flag rules, adds the AI service's flags, and asks the AI service for a draft summary.
5. Doctor sees urgent patients first, edits the draft, approves it, and exports FHIR JSON.

## 4. Where each secret lives

| Secret | Lives in | Visible to browser |
|---|---|---|
| `JWT_SECRET`, `MONGO_URI` | `server/.env` | No |
| `AI_SERVICE_KEY` | `server/.env` and `ai-service/.env` | No |
| LLM API key | `ai-service/.env` | No |
| ABDM client ID and secret (later) | `server/.env` | No |
| `VITE_API_URL` | `client/.env` | Yes (it is only a URL) |

## 5. Rules for the team

- Update `docs/api-contract.md` before changing any AI request or response.
- Never commit `.env` files or uploaded reports.
- The browser talks only to the Node server.
- AI output is always a draft. The doctor decides.
