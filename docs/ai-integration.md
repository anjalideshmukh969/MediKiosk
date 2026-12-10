# Connecting the real AI service

The backend already works with sample answers (`AI_MOCK=true`). This page is for the AI/ML Engineer and for the day you switch to the real service. The exact request and response shapes are in `api-contract.md`.

## 1. How the backend calls the AI service

Only `server/src/services/aiService.js` makes these calls. Each call:
- goes to `AI_SERVICE_URL` + the path (`/ocr`, `/redflags`, `/summarize`)
- carries the header `X-AI-KEY: <AI_SERVICE_KEY>`
- times out after 10 seconds (red flags) or 30 seconds (OCR, summary)

| When | Endpoint | Where in the code | If it fails |
|---|---|---|---|
| Patient uploads a report | `POST /ocr` | `documentController.js` | Report is saved with status `failed`. Patient can retry. |
| Patient submits the interview | `POST /redflags` | `interviewController.js` (`submit`) | The server's own rules (`redFlagRules.js`) still decide. |
| Right after red flags | `POST /summarize` | `interviewController.js` (`submit`) | Summary is marked `ai_unavailable`. The doctor sees the raw answers. |

Important: the server **always** runs its own red-flag rules. The AI service's flags are added on top, so the AI can add flags but never remove one our rules found.

## 2. What the AI/ML Engineer builds

Follow `api-contract.md` exactly:
1. FastAPI routes with the same paths and response shapes (return fixed sample data first).
2. A check for the `X-AI-KEY` header on every route except `GET /health` (use `secrets.compare_digest`).
3. Pydantic models for every request, with errors in the contract's error format.
4. Replace the samples with real models one by one: `/ocr`, then `/redflags`, then `/summarize`.

Rules for the summary: write it in English, use only facts from the input, never invent a diagnosis or treatment, and leave a field `null` or empty when the information is missing.

## 3. Switching from mock to real

1. Start the AI service: `uvicorn main:app --port 8000`
2. Check it: open `http://localhost:8000/health`
3. In `server/.env` set:
   ```
   AI_MOCK=false
   AI_SERVICE_URL=http://localhost:8000
   AI_SERVICE_KEY=<same value as in ai-service/.env>
   ```
4. Restart the server and run the demo flow again.

No frontend change is needed. The screens show whatever the backend returns.

## 4. If something goes wrong

| Symptom | Likely cause |
|---|---|
| Summary shows "AI draft is not available" | AI service is down, the key is wrong (401), or it took more than 30 seconds |
| Server log: `AI service /redflags failed with status 401` | `AI_SERVICE_KEY` differs between the two `.env` files |
| Server log: `AI service /ocr failed with status 422` | The AI service rejected the request shape. Compare with the contract. |
| OCR always `failed` | Tesseract is not installed on the AI service machine, or the file is unreadable |
| Reports read fine but medicines are empty | The medicine extractor found nothing. Return the text and a low confidence, not an error. |

## 5. Things to settle together

- The summary language is always English, even when the patient answered in Hindi.
- Free-text answers arrive in the patient's own language, so the models must handle Hindi text.
- Optional endpoints `/transcribe` and `/prakriti` exist in the contract, but the backend does not call them yet.
