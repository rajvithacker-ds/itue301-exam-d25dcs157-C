import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import FloatingContact from "./components/FloatingContact";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

// loaded only when /doctor or /admin is opened (separate bundle chunks)
const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));

function PanelLoader({ text }) {
  return (
    <div className="page-loader">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );
}

function App() {
  return (
    <div className="app">
      <NavBar />
      <main className="main">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute role="doctor">
                <Suspense fallback={<PanelLoader text="Loading doctor tools…" />}>
                  <DoctorPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Suspense fallback={<PanelLoader text="Loading clinic overview…" />}>
                  <AdminPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <FloatingContact />
    </div>
  );
}

export default App;
