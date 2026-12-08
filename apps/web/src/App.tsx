import Header from "./components/Header";
import ProfileScreen from "./components/ProfileScreen";
import ForgotPasswordScreen from "./components/ForgotPasswordScreen";
import ResetPasswordScreen from "./components/ResetPasswordScreen";
import HomeScreen from "./components/HomeScreen";
import MyLibraryScreen from "./components/MyLibraryScreen";
import LoginSignupScreen from "./components/LoginSignupScreen";
import RoadmapScreen from "./components/RoadmapScreen";
import RoadmapStepScreen from "./components/RoadmapStepScreen";
import PracticeToolsScreen from "./components/practicetools";
import EarTrainingScreen from "./components/EarTrainingScreen";
import ResourcesScreen from "./components/resources";
import "./styles/legato-screens.css";

// Vite serves direct access to the app's page paths without a routing dependency.
export default function App() {
  const path = window.location.pathname.replace(/\/$/, "") || "/";

  if (path === "/library") return <MyLibraryScreen />;
  if (path === "/profile") return <ProfileScreen />;
  if (path === "/auth" || path === "/login" || path === "/signup") return <LoginSignupScreen />;
  if (path === "/reset-password") return <ResetPasswordScreen />;
  if (path === "/forgot-password") return <ForgotPasswordScreen />;
  if (path === "/roadmap" || path === "/roadmaps") return <RoadmapScreen />;
  if (path.startsWith("/roadmaps/")) {
    return path.includes("/steps/") ? <RoadmapStepScreen /> : <RoadmapScreen />;
  }
  if (path.startsWith("/roadmap/") || path.startsWith("/roadmaps/")) return <RoadmapStepScreen />;
  if (path === "/practice-tools/ear-training") return <EarTrainingScreen />;
  if (path === "/practice-tools" || path.startsWith("/practice-tools/")) return <PracticeToolsScreen />;
  if (path === "/resources" || path.startsWith("/resources/")) return <ResourcesScreen />;

  // Preserve the existing home screen built by another team member.
  return (
    <div className="min-h-screen">
      <Header variant="home" />
      <HomeScreen />
    </div>
  );
}