import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./shared/components/Navbar/Navbar.jsx";
import HomePage from "./pages/Home.jsx";
import BusCompanyPage from "./features/company/pages/ListBusCompany.jsx";
import LoginPage from "./features/auth/pages/Login.jsx";
import RegisterPage from "./features/auth/pages/Register.jsx";
import TicketList from "./features/tickets/pages/TicketList.jsx";
import AssignedTripsPage from "./features/trips/pages/AssignedTrips.jsx";
import {
  getAuthSession,
  logout as clearAuthSession,
} from "./features/auth/api.js";

export default function App() {
  const [session, setSession] = useState(getAuthSession);
  const isStaff = ["STAFF", "DRIVER", "CONDUCTOR"].includes(session?.role);
  const isBusCompany = session?.role === "BUSCOMPANY";
  const user = session
    ? {
        role: session.role,
        fullName: session.username || session.email,
      }
    : null;

  function handleLogout() {
    clearAuthSession();
    setSession(null);
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              isStaff ? (
                <Navigate to="/operations/my-trips" replace />
              ) : isBusCompany ? (
                <Navigate to="/operations/tickets" replace />
              ) : (
                <HomePage />
              )
            }
          />
          <Route path="/bus-companies" element={<BusCompanyPage />} />
          <Route
            path="/admin/tickets"
            element={
              session?.role === "ADMIN" ? (
                <TicketList role="ADMIN" />
              ) : (
                <Navigate to={session ? "/" : "/login"} replace />
              )
            }
          />
          <Route
            path="/operations/tickets"
            element={
              isBusCompany ? (
                <TicketList role="BUSCOMPANY" />
              ) : (
                <Navigate to={session ? "/" : "/login"} replace />
              )
            }
          />
          <Route
            path="/operations/my-trips"
            element={
              isStaff ? (
                <AssignedTripsPage />
              ) : (
                <Navigate to={session ? "/" : "/login"} replace />
              )
            }
          />
          <Route
            path="/login"
            element={<LoginPage onAuthenticated={setSession} />}
          />
          <Route
            path="/register"
            element={<RegisterPage onAuthenticated={setSession} />}
          />
        </Routes>
      </main>
    </>
  );
}