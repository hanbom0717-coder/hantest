import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import LoginPage from "./pages/LoginPage";
import AuthCallback from "./pages/AuthCallback";
import Members from "./pages/Members";
import ClubPage from "./pages/ClubPage";
import AdminPage from "./pages/AdminPage";

function Router() {
  // make sure to consider if you need authentication for certain routes
  // ClubPage는 URL 파라미터로 clubId를 받음
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={LoginPage} />
      <Route path="/auth/callback" component={AuthCallback} />
      <Route path="/members" component={Members} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/club/:clubId" component={ClubPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
