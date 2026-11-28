import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./shared/components/Navbar/Navbar.jsx";
import HomePage from "./pages/Home.jsx";
import BusCompanyPage from "./features/company/pages/ListBusCompany.jsx";
import BusCompanyProfilePage from "./features/company/pages/BusCompanyProfile.jsx";
import CompanyTicketManager from "./features/company/pages/CompanyTicketManager";
import LoginPage from "./features/auth/pages/Login.jsx";
import RegisterPage from "./features/auth/pages/Register.jsx";
import TicketList from "./features/tickets/pages/TicketList.jsx";
import AssignedTripsPage from "./features/trips/pages/AssignedTrips.jsx";
import UserManagement from "./features/admin/pages/UserManagement.jsx";
import CompanyManagement from "./features/admin/pages/CompanyManagement.jsx";
import TripManagement from "./features/admin/pages/TripManagement.jsx";
import VehicleManagement from "./features/admin/pages/VehicleManagement.jsx";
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

  function AdminRoute({ children }) {
    return user?.role === "ADMIN" ? children : <Navigate to="/" replace />;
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
          {/* Admin routes */}
<Route
  path="/admin"
  element={
    <AdminRoute>
      <Navigate to="/admin/users" replace />
    </AdminRoute>
  }
/>

<Route
  path="/admin/users"
  element={
    <AdminRoute>
      <UserManagement />
    </AdminRoute>
  }
/>

<Route
  path="/admin/companies"
  element={
    <AdminRoute>
      <CompanyManagement />
    </AdminRoute>
  }
/>

<Route
  path="/admin/trips"
  element={
    <AdminRoute>
      <TripManagement />
    </AdminRoute>
  }
/>

<Route
  path="/admin/vehicles"
  element={
    <AdminRoute>
      <VehicleManagement />
    </AdminRoute>
  }
/>

<Route
  path="/admin/tickets"
  element={
    <AdminRoute>
      <TicketList role="ADMIN" />
    </AdminRoute>
  }
/>

{/* Bus company routes */}
<Route
  path="/bus-companies/:id"
  element={<BusCompanyProfilePage />}
/>

<Route
  path="/company/tickets"
  element={
    isBusCompany ? (
      <CompanyTicketManager />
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

{/* Staff routes */}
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
