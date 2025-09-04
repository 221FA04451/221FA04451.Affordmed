import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import Redirect from "@/pages/redirect";
import NotFound from "@/pages/not-found";

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      {/* Redirect route - no sidebar */}
      <Route path="/:shortCode">
        {(params) => <Redirect />}
      </Route>
      
      {/* Dashboard routes - with sidebar */}
      <Route path="/">
        <AppLayout>
          <Dashboard />
        </AppLayout>
      </Route>
      
      <Route path="/links">
        <AppLayout>
          <Dashboard />
        </AppLayout>
      </Route>
      
      <Route path="/analytics">
        <AppLayout>
          <Dashboard />
        </AppLayout>
      </Route>
      
      <Route path="/settings">
        <AppLayout>
          <Dashboard />
        </AppLayout>
      </Route>
      
      {/* 404 fallback */}
      <Route>
        <NotFound />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
