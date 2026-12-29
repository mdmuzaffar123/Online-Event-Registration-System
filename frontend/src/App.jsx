import { Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

// Public
import Home from "./pages/public/Home.jsx";
import EventsList from "./pages/public/EventsList.jsx";
import EventDetails from "./pages/public/EventDetails.jsx";
import About from "./pages/public/About.jsx";
import Contact from "./pages/public/Contact.jsx";
import NotFound from "./pages/public/NotFound.jsx";

// Auth
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";

// User
import UserDashboard from "./pages/user/UserDashboard.jsx";
import MyRegistrations from "./pages/user/MyRegistrations.jsx";
import MyTickets from "./pages/user/MyTickets.jsx";
import Notifications from "./pages/user/Notifications.jsx";
import ProfileSettings from "./pages/user/ProfileSettings.jsx";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ManageEvents from "./pages/admin/ManageEvents.jsx";
import EventForm from "./pages/admin/EventForm.jsx";
import ManageRegistrations from "./pages/admin/ManageRegistrations.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import ManageCategories from "./pages/admin/ManageCategories.jsx";
import Reports from "./pages/admin/Reports.jsx";
import ContactMessages from "./pages/admin/ContactMessages.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<EventsList />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* User dashboard */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout variant="user" />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/dashboard/registrations" element={<MyRegistrations />} />
        <Route path="/dashboard/tickets" element={<MyTickets />} />
        <Route path="/dashboard/notifications" element={<Notifications />} />
        <Route path="/dashboard/profile" element={<ProfileSettings />} />
      </Route>

      {/* Admin dashboard */}
      <Route
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout variant="admin" />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/events" element={<ManageEvents />} />
        <Route path="/admin/events/new" element={<EventForm />} />
        <Route path="/admin/events/:id/edit" element={<EventForm />} />
        <Route path="/admin/registrations" element={<ManageRegistrations />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/categories" element={<ManageCategories />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/messages" element={<ContactMessages />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
