// STYLE: Muted Mauve — shared dark ink workspace shell with light primary text and quiet mauve signal states.
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import AppPages from "./pages/AppPages";
import Home from "./pages/Home";
import Overview from "./pages/Overview";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/overview" component={Overview} />
    <Route path="/repository"><AppPages page="repository" /></Route>
    <Route path="/architecture"><AppPages page="architecture" /></Route>
    <Route path="/code-explorer"><AppPages page="code-explorer" /></Route>
    <Route path="/knowledge-graph"><AppPages page="knowledge-graph" /></Route>
    <Route path="/ai-analysis"><AppPages page="ai-analysis" /></Route>
    <Route path="/impact-analysis"><AppPages page="impact-analysis" /></Route>
    <Route path="/history"><AppPages page="history" /></Route>
    <Route path="/reports"><AppPages page="reports" /></Route>
    <Route path="/settings"><AppPages page="settings" /></Route>
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light" switchable><TooltipProvider><Toaster theme="light" /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
