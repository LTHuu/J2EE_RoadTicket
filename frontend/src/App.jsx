import { useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Navbar from "./shared/components/Navbar/Navbar.jsx";
import HomePage from "./pages/Home.jsx";
import GuidePage from "./pages/Guide.jsx";
import AboutPage from "./pages/About.jsx";
import BusCompanyPage from "./features/company/pages/ListBusCompany.jsx";
import BusCompanyProfilePage from "./features/company/pages/BusCompanyProfile.jsx";
import CompanyTicketManager from "./features/company/pages/CompanyTicketManager";
import LoginPage from "./features/auth/pages/Login.jsx";
import RegisterPage from "./features/auth/pages/Register.jsx";
import TicketList from "./features/tickets/pages/TicketList.jsx";
import AssignedTripsPage from "./features/trips/pages/AssignedTrips.jsx";
import StaffPassengersPage from "./features/trips/pages/StaffPassengersPage.jsx";
import StaffCheckInPage from "./features/trips/pages/StaffCheckInPage.jsx";
import UserManagement from "./features/admin/pages/UserManagement.jsx";
import AdminDashboard from "./features/admin/pages/AdminDashboard.jsx";
import CompanyManagement from "./features/admin/pages/CompanyManagement.jsx";
import TripManagement from "./features/admin/pages/TripManagement.jsx";
import VehicleManagement from "./features/admin/pages/VehicleManagement.jsx";
import StaffManagement from "./features/company/pages/StaffManagement.jsx";
import CompanyTripsPage from "./features/company/pages/CompanyTripsPage.jsx";
import CompanyVehiclesPage from "./features/company/pages/CompanyVehiclesPage.jsx";
import CompanyVehicleSeatsPage from "./features/company/pages/CompanyVehicleSeatsPage.jsx";
import CompanyRoutesPage from "./features/company/pages/CompanyRoutesPage.jsx";
import ProfilePage from "./features/profile/pages/Profile.jsx";
import ConfirmPasswordChangePage from "./features/profile/pages/ConfirmPasswordChange.jsx";
import CustomerChatWidget from "./features/chatbot/components/CustomerChatWidget.jsx";
import MyTicketsPage from "./features/tickets/pages/MyTickets.jsx";
import PaymentResultPage from "./features/payment/pages/PaymentResult.jsx";
import CompanyStatisticsPage from "./features/company/pages/CompanyStatisticsPage.jsx";
import { roleConfig } from "./config/roleConfig.js";
import {
  getAuthSession,
  logout as clearAuthSession,
} from "./features/auth/api.js";

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState(getAuthSession);
  const isStaff = ["STAFF", "DRIVER", "CONDUCTOR"].includes(session?.role);
  const isBusCompany = session?.role === "BUSCOMPANY";
  const roleHomePath = roleConfig[session?.role]?.homePath ?? "/";
  const user = session
    ? {
        role: session.role,
        fullName: session.username || session.email,
      }
    : null;

  function handleLogout() {
    clearAuthSession();
    setSession(null);
    navigate("/", { replace: true });
  }

  // Đây là lớp chặn route ở giao diện; backend vẫn phải tự kiểm tra quyền API.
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
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/payment/result" element={<PaymentResultPage />} />
          {/* Admin routes */}
<Route
  path="/admin"
  element={
    <AdminRoute>
      <AdminDashboard />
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

<Route
  path="/operations/trips"
  element={
    isBusCompany ? (
      <CompanyTripsPage />
    ) : (
      <Navigate to={session ? "/" : "/login"} replace />
    )
  }
/>

<Route
  path="/operations/vehicles"
  element={
    isBusCompany ? (
      <CompanyVehiclesPage session={session} />
    ) : (
      <Navigate to={session ? "/" : "/login"} replace />
    )
  }
/>

<Route
  path="/operations/vehicles/:vehicleId/seats"
  element={
    isBusCompany ? (
      <CompanyVehicleSeatsPage />
    ) : (
      <Navigate to={session ? "/" : "/login"} replace />
    )
  }
/>

<Route
  path="/operations/staff"
  element={
    isBusCompany ? (
      <StaffManagement session={session} />
    ) : (
      <Navigate to={session ? "/" : "/login"} replace />
    )
  }
/>

<Route
  path="/operations/routes"
  element={
    isBusCompany ? (
      <CompanyRoutesPage />
    ) : (
      <Navigate to={session ? "/" : "/login"} replace />
    )
  }
/>

<Route
  path="/operations/statistics"
  element={
    isBusCompany ? (
      <CompanyStatisticsPage />
    ) : (
      <Navigate to={session ? "/" : "/login"} replace />
    )
  }
/>

<Route
  path="/operations/profile"
  element={
    isBusCompany ? (
      <BusCompanyProfilePage management />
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
  path="/operations/passengers"
  element={
    isStaff ? <StaffPassengersPage /> : <Navigate to={session ? "/" : "/login"} replace />
  }
/> 
<Route
  path="/operations/check-in"
  element={
    isStaff ? <StaffCheckInPage /> : <Navigate to={session ? "/" : "/login"} replace />
  }
/>
<Route
  path="/my-tickets"
  element={
    session?.role === "CUSTOMER" ? (
      <MyTicketsPage />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>
<Route
  path="/profile"
  element={
    session ? (
      <ProfilePage />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>
<Route
  path="/confirm-password-change"
  element={<ConfirmPasswordChangePage />}
/>
          <Route
            path="/login"
            element={
              session ? (
                <Navigate to={roleHomePath} replace />
              ) : (
                <LoginPage onAuthenticated={setSession} />
              )
            }
          />
          <Route
            path="/register"
            element={<RegisterPage onAuthenticated={setSession} />}
          />
        </Routes>
      </main>
      {session?.role === "CUSTOMER" && <CustomerChatWidget />}
    </>
  );
}
