import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Library from "./pages/Library";
import Record from "./pages/Record";
import Piece from "./pages/Piece";
import PostPage from "./pages/PostPage";
import Score from "./pages/Score";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Saved from "./pages/Saved";
import LogPractice from "./pages/LogPractice";
import About from "./pages/About";
import Explore from "./pages/Explore";
import Onboarding from "./pages/Onboarding";
import Landing from "./pages/Landing";
import SignIn from "./pages/SignIn";
import NotFound from "./pages/NotFound";
import { ProfileProvider } from "./hooks/use-profile";
import { AccountGate } from "./components/AccountGate";
import { ErrorBoundary, ErrorPage } from "./components/StatusPage";

const queryClient = new QueryClient();

const Pages = () => (
  <AccountGate>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/library" element={<Library />} />
      <Route path="/record" element={<Record />} />
      <Route path="/piece/:id" element={<Piece />} />
      <Route path="/post/:id" element={<PostPage />} />
      <Route path="/dashboard" element={<Navigate to="/library" replace />} />
      <Route path="/score/:id" element={<Score />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/journal" element={<Navigate to="/log-practice" replace />} />
      <Route path="/saved" element={<Saved />} />
      <Route path="/log-practice" element={<LogPractice />} />
      <Route path="/about" element={<About />} />
      <Route path="/about/privacy" element={<About />} />
      <Route path="/about/terms" element={<About />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/sign-in" element={<SignIn key="sign-in" />} />
      <Route path="/sign-up" element={<SignIn key="sign-up" mode="sign-up" />} />
      <Route path="/onboarding" element={<Onboarding />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </AccountGate>
);

// useBlocker, which protects unposted videos, only works inside a data router.
const router = createBrowserRouter([{ path: "*", element: <Pages />, errorElement: <ErrorPage /> }]);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ProfileProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <RouterProvider router={router} />
        </TooltipProvider>
      </ProfileProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
