# MediKiosk: API Contract (Node server <-> Python AI service)

Version: 1.0 (draft for approval by the Full-Stack Developer and the AI/ML Engineer)
Rule: **update this file before changing any request or response format.**

> Student prototype. The AI service never diagnoses or prescribes. Every output is a **draft** for a doctor to review. Use fake or sample data only.

---

## 1. Basics

| Item | Value |
|---|---|
| Who calls | Only the Node server (`server/src/services/aiService.js`). The browser never calls this service. |
| Base URL | `AI_SERVICE_URL` (local: `http://localhost:8000`) |
| Format | JSON, except `/ocr` and `/transcribe` (multipart file upload) |
| Auth | Header `X-AI-KEY: <shared secret>` on **every** request except `GET /health`. Wrong or missing key returns 401. |
| Secrets | `AI_SERVICE_KEY` is in both `.env` files. The LLM API key lives only in `ai-service/.env`. |
| Language codes | `en`, `hi`, `mr` |
| Time format | ISO 8601 strings |

### Timeouts (Node side)
| Endpoint | Timeout |
|---|---|
| `/health` | 3 s |
| `/redflags` | 10 s |
| `/ocr`, `/summarize`, `/transcribe`, `/prakriti` | 30 s |

### Error format (all endpoints)
```json
{ "error": { "code": "BAD_INPUT", "message": "answers must be a non-empty list" } }
```
| HTTP | code | Meaning |
|---|---|---|
| 401 | `UNAUTHORIZED` | Missing or wrong `X-AI-KEY` |
| 413 | `FILE_TOO_LARGE` | File over 10 MB (audio over 25 MB) |
| 415 | `UNSUPPORTED_FILE` | OCR accepts jpg, png, pdf. Transcribe accepts wav, mp3, m4a, webm. |
| 422 | `BAD_INPUT` | Body missing fields or wrong types |
| 500 | `INTERNAL` | Unexpected failure (never include stack traces) |
| 503 | `MODEL_UNAVAILABLE` | A model or the LLM API is not ready |

### What Node does when this service fails
- **Red flags:** Node falls back to its own rule list (`redFlagRules.js`) and marks `source: "node-rules"`.
- **Summary:** Node saves the session with `summaryStatus: "ai_unavailable"`. The doctor still sees the raw answers.
- **OCR:** the document is saved with `ocrStatus: "failed"` and the patient can retry.
- `AI_MOCK=true` on Node returns the sample responses in section 4, with no AI service running.

---

## 2. Shared data shape: answers

Node sends interview answers as a list. Choice questions carry a language-independent `code`. Free text stays in the patient's language, and the AI service must handle `en`, `hi` and `mr`.

```json
{
  "questionId": "chest_pain_now",
  "question": "Do you have chest pain right now?",
  "type": "single_choice",
  "redFlagQuestion": true,
  "answer": { "code": "yes", "label": "Yes, it is happening now" }
}
```
| Field | Notes |
|---|---|
| `type` | `single_choice`, `multi_choice`, `yes_no`, `text`, `number` |
| `answer` | Choice types: `{code, label}` (multi: a list of those). Text: a string. Number: a number. |
| `redFlagQuestion` | `true` for questions Node already marks as red-flag candidates |

---

## 3. Endpoints

### 3.1 `GET /health`
No auth required.
```json
{ "status": "ok", "models": { "redflag": "loaded", "ocr": "loaded", "ner": "loaded", "whisper": "not_loaded", "prakriti": "not_loaded" }, "version": "1.0" }
```

### 3.2 `POST /ocr`  (call #1)
Called when a patient uploads a report. `multipart/form-data`:

| Field | Type | Notes |
|---|---|---|
| `file` | file | jpg, png or pdf, max 10 MB |
| `language` | string | Optional hint: `en`, `hi`, `mr` |

Response 200:
```json
{
  "text": "Tab Metformin 500mg twice daily after food ...",
  "medicines": [
    { "name": "Metformin", "dose": "500 mg", "frequency": "twice daily", "confidence": 0.91 }
  ],
  "confidence": 0.84,
  "pages": 1,
  "model_version": "tesseract5+ner-0.1"
}
```
- `medicines[].dose` and `frequency` may be `null` if not found.
- `confidence` is 0 to 1. Node shows low-confidence results to the doctor with a warning.
- Handwriting will often fail. Return the text you got and a low confidence, not an error.

### 3.3 `POST /redflags`  (call #2)
Called when the patient submits the interview. Rules plus ML.

Request:
```json
{
  "language": "en",
  "answers": [ /* list from section 2 */ ],
  "patient": { "age": 54, "gender": "male" }
}
```
Response 200:
```json
{
  "urgency": "urgent",
  "flags": [
    {
      "code": "CHEST_PAIN_ACTIVE",
      "label": "Chest pain right now",
      "severity": "high",
      "source": "rule",
      "evidence": ["chest_pain_now"]
    }
  ],
  "model_version": "redflag-0.1"
}
```
| Field | Values |
|---|---|
| `urgency` | `normal` or `urgent`. Urgent if any flag has severity `high`. |
| `severity` | `low`, `medium`, `high` |
| `source` | `rule` or `ml` |
| `evidence` | Question IDs that caused the flag |

- No flags: return `"urgency": "normal"` and `"flags": []`.
- This is a screening aid. The doctor always decides.

### 3.4 `POST /summarize`  (call #3)
Called right after `/redflags`, once any OCR results exist.

Request:
```json
{
  "language": "en",
  "answers": [ /* section 2 */ ],
  "patient": { "age": 54, "gender": "male" },
  "redFlags": [ /* flags from /redflags */ ],
  "documents": [
    { "filename": "report1.jpg", "text": "...", "medicines": [ { "name": "Metformin", "dose": "500 mg", "frequency": "twice daily" } ] }
  ]
}
```
Response 200:
```json
{
  "draft": true,
  "summary": {
    "chiefComplaint": "Chest discomfort for 2 days",
    "historyOfPresentIllness": "54-year-old male reports ...",
    "pastHistory": ["Type 2 diabetes"],
    "currentMedicines": [ { "name": "Metformin", "dose": "500 mg", "frequency": "twice daily", "source": "document" } ],
    "allergies": ["None reported"],
    "familyHistory": ["Father: hypertension"],
    "lifestyle": { "diet": "Vegetarian", "sleep": "Disturbed", "exercise": "None" },
    "ayushHistory": { "prakriti": null, "notes": [] },
    "redFlags": ["Chest pain right now"],
    "documentFindings": ["Report1: on Metformin 500 mg twice daily"]
  },
  "disclaimer": "AI-generated draft for doctor review. Not a diagnosis.",
  "model_version": "llm-summary-0.1"
}
```
- Write the summary in **English** for the doctor (the summary language is fixed for now), even if the patient answered in Hindi.
- Use only facts present in the input. If something is missing, use `null` or an empty list. **Never invent facts, diagnoses or treatments.**
- `currentMedicines[].source` is `patient` (typed in the interview) or `document` (from OCR).

### 3.5 `POST /transcribe`  (optional, call #4)
`multipart/form-data`: `file` (wav, mp3, m4a, webm; max 25 MB) and `language`.
```json
{ "text": "mujhe do din se seene mein dard hai", "language": "hi", "model_version": "whisper-small" }
```
Not needed for the first demo (the browser does speech input).

### 3.6 `POST /prakriti`  (optional, call #5)
Request: `{ "language": "hi", "answers": [ /* only the Ayurveda questions */ ] }`
```json
{ "scores": { "vata": 0.52, "pitta": 0.31, "kapha": 0.17 }, "dominant": "vata", "model_version": "prakriti-0.1" }
```
Scores sum to about 1. This is a draft indicator for the doctor, not a diagnosis.

---

## 4. Mock responses (used when `AI_MOCK=true`)

Node returns exactly these, so the frontend and demo work without the AI service.

- `/ocr`: the sample in 3.2
- `/redflags`: the sample in 3.3 if any answer to `chest_pain_now` has code `yes`, otherwise `{ "urgency": "normal", "flags": [] }`
- `/summarize`: the sample in 3.4
- `/transcribe`, `/prakriti`: not mocked (optional features)

---

## 5. AI/ML Engineer checklist

1. Create FastAPI routes with exactly the paths and shapes above, returning mock data first.
2. Add `X-AI-KEY` check as a FastAPI dependency (use constant-time comparison).
3. Validate requests with Pydantic models. Return 422 in the error format above.
4. Replace mocks with real models one by one: `/ocr`, then `/redflags`, then `/summarize`.
5. Save trained model files under `ai-service/ml/models/` (git-ignored) and document how to regenerate them.
6. Write `ai-service/.env.example` with `AI_SERVICE_KEY`, the LLM API key name, and the Whisper model size.
7. Document the training data source and simple metrics (precision and recall for red flags) in `docs/`.

## 6. Change log
| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-12-10 | First draft |
