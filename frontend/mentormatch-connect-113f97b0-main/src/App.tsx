import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicLayout } from "@/components/PublicLayout";
import { NotificationProvider } from "@/contexts/NotificationContext";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SignupMentee from "./pages/SignupMentee";
import SignupMentor from "./pages/SignupMentor";
import NotFound from "./pages/NotFound";
import AboutUs from "./pages/AboutUs";

// Mentee pages
import MenteeDashboard from "./pages/mentee/MenteeDashboard";
import BrowseMentors from "./pages/mentee/BrowseMentors";
import MentorDetail from "./pages/mentee/MentorDetail";
import MenteeSessions from "./pages/mentee/MenteeSessions";
import MenteeProfile from "./pages/mentee/MenteeProfile";
import SubmitFeedback from "./pages/mentee/SubmitFeedback";
import MenteeNotifications from "./pages/mentee/MenteeNotifications";
import MenteeFeedbackReceived from "./pages/mentee/MenteeFeedbackReceived";
import MenteeRecommendations from "./pages/mentee/MenteeRecommendations";
import MentorshipProgress from "./pages/mentee/MentorshipProgress";
import AIMentorHome from "./pages/mentee/AIMentorHome";
import CareerRoadmap from "./pages/mentee/CareerRoadmap";
import TestSetup from "./pages/mentee/TestSetup";
import TestScreen from "./pages/mentee/TestScreen";
import TestResults from "./pages/mentee/TestResults";
import ResumeAnalyzer from "./pages/mentee/ResumeAnalyzer";
import ResumeBuilder from './pages/mentee/ResumeBuilder';
import ResumeBuilderNew from './pages/mentee/ResumeBuilderNew';



// Mentor pages
import MentorDashboard from "./pages/mentor/MentorDashboard";
import MentorAvailability from "./pages/mentor/MentorAvailability";
import MentorProfile from "./pages/mentor/MentorProfile";
import MentorSessions from "./pages/mentor/MentorSessions";
import MentorNotifications from "./pages/mentor/MentorNotifications";
import SubmitMentorFeedback from "./pages/mentor/SubmitMentorFeedback";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import PendingMentors from "./pages/admin/PendingMentors";
import ManageUsers from "./pages/admin/ManageUsers";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminFeedback from "./pages/admin/AdminFeedback";

const queryClient = new QueryClient();

import { AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";

const AppRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup/mentee" element={<SignupMentee />} />
          <Route path="/signup/mentor" element={<SignupMentor />} />
        </Route>

        {/* Mentee routes */}
        <Route
          path="/mentee/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MenteeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/mentors"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <BrowseMentors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/mentors/:mentorId"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MentorDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/sessions"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MenteeSessions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/profile"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MenteeProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/feedback/:bookingId"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <SubmitFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/notifications"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MenteeNotifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/feedback-received"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MenteeFeedbackReceived />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/recommendations"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MenteeRecommendations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/progress"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <MentorshipProgress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <AIMentorHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor/roadmap"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <CareerRoadmap />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor/setup"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <TestSetup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor/test/:testId"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <TestScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor/results/:testId"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <TestResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor/resume-analyzer"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <ResumeAnalyzer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/ai-mentor/resume-builder"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <ResumeBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentee/resume-builder-new"
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <ResumeBuilderNew />
            </ProtectedRoute>
          }
        />

        {/* Mentor routes */}
        <Route
          path="/mentor/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Mentor']}>
              <MentorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/availability"
          element={
            <ProtectedRoute allowedRoles={['Mentor']}>
              <MentorAvailability />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/sessions"
          element={
            <ProtectedRoute allowedRoles={['Mentor']}>
              <MentorSessions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/profile"
          element={
            <ProtectedRoute allowedRoles={['Mentor']}>
              <MentorProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/notifications"
          element={
            <ProtectedRoute allowedRoles={['Mentor']}>
              <MentorNotifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/submit-feedback"
          element={
            <ProtectedRoute allowedRoles={['Mentor']}>
              <SubmitMentorFeedback />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/pending-mentors"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <PendingMentors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/feedback"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />

        {/* Catch-all routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};



const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
          <AuthProvider>
            <NotificationProvider>
              <AppRoutes />
            </NotificationProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
