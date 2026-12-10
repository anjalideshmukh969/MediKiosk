import { Routes, Route, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Consent from "./pages/patient/Consent";
import AbhaLink from "./pages/patient/AbhaLink";
import Interview from "./pages/patient/Interview";
import Upload from "./pages/patient/Upload";
import Status from "./pages/patient/Status";
import Dashboard from "./pages/doctor/Dashboard";
import PatientSummary from "./pages/doctor/PatientSummary";

// every page sits between the Navbar and the disclaimer footer
const patient = (el) => <ProtectedRoute role="patient">{el}</ProtectedRoute>;
const doctor = (el) => <ProtectedRoute role="doctor">{el}</ProtectedRoute>;

export default function App() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/patient/consent" element={patient(<Consent />)} />
          <Route path="/patient/abha" element={patient(<AbhaLink />)} />
          <Route path="/patient/interview" element={patient(<Interview />)} />
          <Route path="/patient/upload/:sessionId" element={patient(<Upload />)} />
          <Route path="/patient/status" element={patient(<Status />)} />

          <Route path="/doctor" element={doctor(<Dashboard />)} />
          <Route path="/doctor/sessions/:id" element={doctor(<PatientSummary />)} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-line bg-ink px-6 py-6 text-sm text-[#D7E6E1]">
        <div className="mx-auto max-w-[1160px]">{t("common.disclaimer")}</div>
      </footer>
    </div>
  );
}
