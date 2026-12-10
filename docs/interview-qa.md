# MediKiosk: Interview Preparation

Every answer below matches the code we built. Where something is **not** built yet, the answer says so. Saying "I know the limit and here is the next step" is a stronger answer than pretending.

---

## 0. The 60-second pitch

"MediKiosk is a web app for hospital OPDs. Doctors get 2 to 5 minutes per patient, so history-taking is rushed, and Ayurveda history is even longer. Before the visit, the patient gives consent and answers history questions by touch or voice, in English or Hindi, and uploads old reports. Our server checks for emergency symptoms with its own rules plus an AI service, and generates a draft summary. The doctor sees urgent patients first, edits the draft, approves it, and can export FHIR JSON for ABDM. The AI only drafts. The doctor decides."

**Numbers to remember:** 3 services (React, Node, Python AI), 6 MongoDB models, 17 interview questions in 2 languages, 7 red-flag rules, JWT valid 1 hour, bcrypt cost 12, uploads max 10 MB, AI timeouts 10 s and 30 s.

---

## 1. Project and design

**1. Why a separate AI service instead of doing everything in Node?**
The ML and OCR tools (Tesseract, Whisper, scikit-learn, spaCy) are Python. Keeping them in their own service lets the AI/ML Engineer work independently, lets us scale the heavy service separately, and keeps Node fast.

**2. How do the Node server and the AI service stay in sync?**
Through `docs/api-contract.md`: exact request and response shapes, written before coding. Node calls the AI service through one file (`aiService.js`). With `AI_MOCK=true` Node returns the same shapes as sample data, so neither side waits for the other.

**3. What happens when the AI service is down?**
Nothing breaks. Red flags: our own rules always run, so urgent patients are still caught. Summary: the session is saved with `ai_unavailable` and the doctor sees the raw answers. OCR: the report is saved as `failed` and the patient can retry.

**4. Why does the doctor's edit not overwrite the AI draft?**
`Summary` has two fields: `aiDraft` (never changed) and `doctorVersion`. We keep both so there is an audit trail of what the AI wrote and what the doctor changed.

**5. Why can the patient not see the summary until the doctor approves it?**
An AI draft is not medical advice. The patient API returns only a status until the doctor approves. Then it returns the doctor's version.

**6. Why are the interview questions stored on the server?**
One source of truth. The server validates every answer against the question's type and options, the frontend gets the questions in the right language, and the AI service receives the same question IDs.

**7. How do you handle two languages?**
Question text and option labels exist in English and Hindi. Answers to choice questions are stored as language-independent codes (`yes`, `rest`), so rules and the AI do not depend on language. Free text stays in the patient's own language. The UI uses i18next, with English as the fallback for missing Hindi text.

**8. What does "AI only drafts" mean in the system?**
The summary has a disclaimer, it starts as a draft, the doctor must approve it, and an approved summary cannot be edited again (409).

---

## 2. Authentication and security

**9. How does login work?**
Joi validates the input. bcrypt compares the password with the stored hash. We create a JWT (HS256, 1 hour, containing user id and role) and set it in an **httpOnly** cookie.

**10. Why a cookie and not localStorage?**
JavaScript cannot read an httpOnly cookie, so an XSS attack cannot steal the token. The cost is that cookies are sent automatically, so CSRF matters. We reduce that with `sameSite=lax`.

**11. Why `secure` only in production?**
Secure cookies need HTTPS. Localhost uses HTTP, so we turn the flag on only when `NODE_ENV=production`.

**12. What is inside a JWT? Is it encrypted?**
Header, payload and signature. The payload is only base64-encoded, so anyone can read it. That is why it holds only the id and role, never a password or medical data.

**13. Why hash passwords, and why bcrypt with cost 12?**
Hashing is one-way, so a leaked database does not reveal passwords. bcrypt is deliberately slow and adds a salt automatically. Cost 12 means about 4,096 rounds of work (2^12), which is cheap for one login and expensive for brute force.

**14. Why is the password limited to 72 characters?**
bcrypt only reads the first 72 bytes. Longer input would be silently cut.

**15. Why is `role` forced to `patient` at register?**
To stop privilege escalation. If the server trusted a `role` field from the request, anyone could register as a doctor. Doctors are created only by the seed script. Joi also rejects any unknown field, so `{"role":"doctor"}` returns 422. We tested this.

**16. How do you stop NoSQL injection?**
Joi requires `email` to be a string. A body like `{"email": {"$gt": ""}}` is rejected with 422 before it reaches MongoDB. We tested this too.

**17. Why one message, "Invalid email or password"?**
So an attacker cannot learn which emails are registered (user enumeration).

**18. Is there any weakness in login you know about?**
Yes. If the email does not exist, we skip the bcrypt comparison, so that response is slightly faster than a wrong password. That is a timing leak. The fix is to compare against a dummy hash every time.

**19. 401 vs 403?**
401 means not logged in (or an invalid token). 403 means logged in but not allowed, for example a patient calling a doctor route, or a patient who has not given consent.

**20. Where are role checks enforced?**
On the server, in `allowRoles(...)`, for every protected route. The frontend's `ProtectedRoute` only redirects for a better experience. A user can bypass the frontend, but not the server.

**21. What security headers and settings do you use?**
`helmet` for security headers, CORS limited to our frontend with credentials allowed, `x-powered-by` disabled, a JSON body limit of 100 KB, and `trust proxy` so rate limiting sees the real client IP behind a proxy.

**22. Where do secrets live? What stops them reaching the browser?**
Server secrets are in `server/.env`, which is git-ignored. The browser only calls our Node server, never the AI service or ABDM directly. The only frontend variable, `VITE_API_URL`, is public and holds just a URL.

**23. What if a secret is committed to git by mistake?**
Rotate it first (generate a new one and revoke the old), then clean the history if needed. Deleting the file in a new commit does not remove it from history.

**24. Weaknesses you would fix for production?**
Refresh tokens, account lockout after repeated failures, email verification, a CSRF token if the frontend and API are on different sites, checking uploaded file contents, restricting each doctor to their own patients, audit logs, and HTTPS everywhere.

---

## 3. Validation and error handling

**25. Where does validation happen?**
Three places. (1) Joi in `validators/` on the request body. (2) The question checker (`checkAnswer`) validates each interview answer against the question's type and options. (3) The Mongoose models are the last safety net (name length, email format, phone).

**26. Why is the password rule in Joi and not in the model?**
By the time data reaches the model it is already a 60-character hash. A `minlength: 8` there would always pass and check nothing.

**27. Why validate on the server if the frontend already validates?**
Frontend checks can be bypassed with Postman or curl. The server must never trust the client.

**28. How is error handling organized?**
One `errorHandler` middleware. Express 5 forwards errors from async controllers to it automatically, so controllers have no try/catch. It maps known errors (bad JSON, too-large body, upload errors, invalid ids, duplicates) to clean status codes, and in production it hides the message of 500 errors. The detail goes to our log only.

**29. Why hide error details in production?**
Stack traces and database errors help attackers. The client gets a generic message.

---

## 4. Rate limiting, Redis and scaling

**30. How does rate limiting work here?**
`express-rate-limit` counts requests per IP: 300 per 15 minutes overall, 10 failed login or register attempts per 15 minutes (successful ones are not counted), and 5 OTP requests per 10 minutes.

**31. What is the limitation of this version?**
The counters live in the memory of one Node process. With 3 servers behind a load balancer, each has its own counters, so a user effectively gets 3 times the limit, and a restart resets the counters.

**32. How would you fix that with Redis?**
Use `rate-limit-redis` as the store in `middleware/rateLimit.js`, so all servers share the same counters. It is about 10 lines: create a Redis client, pass a `RedisStore` to each limiter. This is not built yet.

**33. Where else would Redis help in this project?**
(1) Pending ABHA OTPs. Today they are in a `Map` in `abhaService.js`. Redis keys with a 5-minute TTL (`SET key value EX 300`) expire by themselves and are shared across servers. (2) A job queue (BullMQ) for OCR and summary, so slow AI calls do not hold up HTTP requests. (3) Caching the doctor dashboard list.

**34. Is the API horizontally scalable?**
Almost. There is no server-side session, because auth state is in the JWT. The things that block it are the in-memory rate limiter and OTP map (Redis fixes both) and uploaded files on local disk (object storage such as S3 fixes that).

**35. Why not use a queue for OCR and summary now?**
For a demo, doing it while the patient waits is simpler, and the AI calls have timeouts and fallbacks. At scale, a queue with a worker is the right design, because OCR can take seconds.

**36. How would you scale the MongoDB side?**
Indexes first. We have a compound index on `{status, urgentRank, submittedAt}` for the doctor list. Then Atlas tier upgrades, read replicas, and paging with a cursor instead of skip for very large lists.

**37. What happens if the AI service is slow?**
Each call has a timeout (10 s for red flags, 30 s for OCR and summary). On timeout the fallback paths run, as in question 3.

---

## 5. Database design

**38. Why six models and not one big patient document?**
Separation of concerns. `User` is only about login and role. ABHA, consent, interview, documents and summary have their own lifecycles and are accessed differently, so they are separate collections linked by ids.

**39. Why is Consent a separate model?**
Consent has its own history (granted, withdrawn, version, time) and is checked by middleware before sensitive routes. Keeping it separate makes that audit easy.

**40. How is the doctor's list sorted?**
Each session has `urgentRank` (1 urgent, 0 normal). The query sorts by `urgentRank` descending, then `submittedAt` descending, using a compound index. Paging is limited to 50 per page.

**41. Why `select: false` on the password field?**
Queries never return the hash unless we ask with `.select("+password")`, so it cannot leak by accident.

**42. Why soft-disable users with `isActive` instead of deleting them?**
Deleting would break links to their consent, interviews and summaries. Health records need an audit trail.

---

## 6. Red flags, files and ABDM

**43. How does red-flag detection work?**
On submit, `redFlagRules.js` runs 7 rules on the answers (for example chest pain now, breathless at rest, fainting, heavy bleeding, stroke signs). Then the AI service's flags are added if it responds. Any "high" flag marks the session urgent.

**44. Why run our own rules even when the AI works?**
Safety. The AI can add flags but can never remove one our rules found, and a patient is never missed because a service was down.

**45. What does the patient see for an emergency?**
During the interview, a hint appears when a red-flag question is answered with the worst option: tell the staff or call 112. After submit, an urgent patient is told to inform the staff at the desk.

**46. How is file upload secured?**
Only JPG, PNG and PDF, max 10 MB, one file per request. Files are saved under random names (so the original name never touches the disk path) in a folder that is not served publicly. They are opened only through `/documents/:id/file`, which checks that the user owns the file or is a doctor. Consent is checked **before** multer, so nothing is saved without consent.

**47. What is the weakness of that file check?**
The type is the one the client declares. A stronger version reads the file's first bytes (magic numbers) and may scan it.

**48. What is ABHA and what is the ABDM sandbox?**
ABHA is India's 14-digit health ID. ABDM (Ayushman Bharat Digital Mission) provides a free sandbox for developers to test integrations. Access needs registration and approval.

**49. Why did you mock ABHA?**
Sandbox access takes approval time and its API versions change. All ABHA logic sits behind `abhaService.js` with `sendOtp` and `verifyOtp`. `ABHA_MOCK=true` uses a fixed OTP. Connecting the real sandbox changes only that file.

**50. What is FHIR, and what do you export?**
FHIR is the standard JSON format for health data. We export a Bundle with a Patient, a Composition (the summary sections) and a MedicationStatement per medicine. It is FHIR-style and not validated against ABDM's profiles, and we say so.

---

## 7. Frontend

**51. How does the frontend know who is logged in?**
`AuthContext` calls `GET /auth/me` when the page loads. If the cookie is valid it gets the user. The token itself is never visible to JavaScript.

**52. How are routes protected?**
`ProtectedRoute` redirects logged-out users to login and sends users with the wrong role to their own home. It is a convenience only, and the server enforces the real rules.

**53. How does voice input work?**
The browser's built-in speech recognition (Web Speech API, in Chrome and Edge) turns speech into text in the answer box. Audio does not go to our server. The AI service's Whisper endpoint is an optional upgrade.

**54. Why a Vite proxy in development?**
It forwards `/api` to the Node server, so the browser sees one origin and cookies and CORS cause no trouble. In production you set `VITE_API_URL` and CORS (`CLIENT_URL`) does the work.

**55. What accessibility choices did you make?**
Labels on all inputs, buttons at least 44px tall, `aria-pressed` and radio roles on choice buttons, `role="alert"` on errors, a progress bar with values, and a visible focus outline.

**56. Name a bug you found and fixed.**
In the doctor's summary form, a text-area component was defined inside the page component, so React recreated it on every keystroke and the cursor jumped out. Moving it outside the component fixed it. The interaction test that types into the box and checks focus now guards against it.

---

## 8. Testing

**57. How did you test it?**
During development we ran 32 backend checks that do not need a database (auth and role rules, forged tokens, injection attempts, rate limiting, red-flag rules, the mock AI, FHIR output, the ABHA mock) and 19 frontend interaction tests with the API mocked. The frontend tests also validated the doctor form's payload against the server's own Joi schema. These test files are not in the repository yet. What is not covered is the database paths and a real browser run.

**58. How would you test it properly?**
Integration tests with an in-memory MongoDB (supertest against the Express app), plus a GitHub Actions workflow running them on every push.

---

## 9. "What would you improve?" (have 3 ready)

1. **Redis** for shared rate limits, OTP expiry, and a BullMQ queue for OCR and summaries. This is the scaling story.
2. **Auth hardening**: refresh tokens, lockout, the timing-leak fix, and a CSRF token if the API and frontend end up on different sites.
3. **Real integrations**: the ABDM sandbox behind `abhaService.js`, and Whisper for voice.
4. Per-doctor access control, audit logs, and file content checks.
5. Docker Compose for one-command setup, CI, and automated tests.

---

## 10. Hard follow-ups, answered honestly

**"Is this production-ready?"**
No. It follows production practices (hashed passwords, validation, rate limits, central error handling, safe cookies), but it is a prototype. The README lists what is missing: Redis, refresh tokens, per-doctor access, real ABDM, and tests.

**"Who is responsible if the AI summary is wrong?"**
The system is built so the doctor decides. The summary is a labelled draft, the doctor must review and approve it, and the original AI draft is kept so any difference can be traced.

**"What patient data do you store, and can it be deleted?"**
Account details, consent, interview answers, uploaded reports with OCR text, and summaries. Consent can be withdrawn, and withdrawal blocks further capture. Deleting a patient's data is not built yet, and it would be needed before any real use.

**"Why MongoDB?"**
The data is nested and flexible (answers, extracted medicines, summaries), and FHIR is JSON. Mongoose adds validation. A relational database would also work.
