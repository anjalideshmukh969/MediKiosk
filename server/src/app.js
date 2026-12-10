import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { globalLimiter } from "./middleware/rateLimit.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.js";
import consentRoutes from "./routes/consent.js";
import abhaRoutes from "./routes/abha.js";
import interviewRoutes from "./routes/interview.js";
import documentRoutes from "./routes/documents.js";
import summaryRoutes from "./routes/summary.js";
import doctorRoutes from "./routes/doctor.js";
import fhirRoutes from "./routes/fhir.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1); // behind a proxy (Render, Nginx) so rate limiting sees the real IP

app.use(helmet());                                                              // security headers
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));           // only our frontend, cookies allowed
app.use(globalLimiter);                                                         // limit requests per IP
app.use(express.json({ limit: "100kb" }));                                      // read JSON, max 100 KB
app.use(cookieParser());                                                        // read cookies (login token)

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/consent", consentRoutes);
app.use("/api/abha", abhaRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/summary", summaryRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/fhir", fhirRoutes);

app.use(notFound);      // unknown URL -> 404
app.use(errorHandler);  // every error ends here

export default app;
