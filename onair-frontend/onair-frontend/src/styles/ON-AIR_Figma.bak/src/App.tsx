import { useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { LoginPage } from "./components/LoginPage";
import { SignupPage } from "./components/SignupPage";
import { Dashboard } from "./components/Dashboard";
import { WorkflowEditor } from "./components/WorkflowEditor";
import { ProjectResults } from "./components/ProjectResults";
import { ManualDubbingPage } from "./components/ManualDubbingPage";

type Page = "landing" | "login" | "signup" | "projects" | "workflow" | "results" | "manual";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const [isDark, setIsDark] = useState(false);

  return (
    <div className="min-h-screen">
      {currentPage === "landing" && (
        <LandingPage 
          onGetStarted={() => setCurrentPage("projects")}
          onLogin={() => setCurrentPage("login")}
        />
      )}
      {currentPage === "login" && (
        <LoginPage
          onBack={() => setCurrentPage("landing")}
          onLogin={() => setCurrentPage("projects")}
          onSignup={() => setCurrentPage("signup")}
        />
      )}
      {currentPage === "signup" && (
        <SignupPage
          onBack={() => setCurrentPage("landing")}
          onSignup={() => setCurrentPage("projects")}
          onLogin={() => setCurrentPage("login")}
        />
      )}
      {currentPage === "projects" && (
        <Dashboard 
          isDark={isDark}
          onCreateProject={() => setCurrentPage("workflow")}
          onEditProject={() => setCurrentPage("workflow")}
          onViewResults={() => setCurrentPage("results")}
          onThemeToggle={() => setIsDark(!isDark)}
          onCreateManualProject={() => setCurrentPage("manual")}
          onCreateCustomProject={() => setCurrentPage("workflow")}
          onLogout={() => setCurrentPage("landing")}
        />
      )}
      {currentPage === "manual" && (
        <ManualDubbingPage
          isDark={isDark}
          onThemeToggle={() => setIsDark(!isDark)}
          onBack={() => setCurrentPage("projects")}
          onComplete={() => setCurrentPage("results")}
        />
      )}
      {currentPage === "workflow" && (
        <WorkflowEditor 
          onBack={() => setCurrentPage("projects")}
          initialIsDark={isDark}
          onViewResults={() => setCurrentPage("results")}
        />
      )}
      {currentPage === "results" && (
        <ProjectResults
          isDark={isDark}
          onBack={() => setCurrentPage("projects")}
          onEditWorkflow={() => setCurrentPage("workflow")}
        />
      )}
    </div>
  );
}
