import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { UserProvider } from "@/contexts/UserContext";
import { Layout } from "@/components/Layout";
import React, { Suspense } from "react";

const Login = React.lazy(() => import("@/pages/Login"));
const Register = React.lazy(() => import("@/pages/Register"));
const Dashboard = React.lazy(() => import("@/pages/Dashboard"));
const Campaigns = React.lazy(() => import("@/pages/Campaigns"));
const Guardian = React.lazy(() => import("@/pages/Guardian"));
const Architect = React.lazy(() => import("@/pages/Architect"));
const Settings = React.lazy(() => import("@/pages/Settings"));
const NotFound = React.lazy(() => import("@/pages/not-found"));

const queryClient = new QueryClient();

const Spinner = () => (
  <div className="flex h-screen w-full items-center justify-center bg-background">
    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  return (
    <Layout>
      <Suspense fallback={<div className="flex h-full items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
        <Component />
      </Suspense>
    </Layout>
  );
}

function PublicOnly({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Redirect to="/dashboard" />;
  return (
    <Suspense fallback={<Spinner />}>
      <Component />
    </Suspense>
  );
}

function Router() {
  const { isAuthenticated } = useAuth();
  return (
    <Switch>
      <Route path="/">
        {isAuthenticated ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>
      <Route path="/login"><PublicOnly component={Login} /></Route>
      <Route path="/register"><PublicOnly component={Register} /></Route>
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/campaigns"><ProtectedRoute component={Campaigns} /></Route>
      <Route path="/guardian"><ProtectedRoute component={Guardian} /></Route>
      <Route path="/architect"><ProtectedRoute component={Architect} /></Route>
      <Route path="/settings"><ProtectedRoute component={Settings} /></Route>
      <Route><Suspense fallback={<div />}><NotFound /></Suspense></Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <UserProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
          </UserProvider>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
