import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { installGlobalErrorHandlers } from "./engine";
import App from "./ui/app/App";
import ErrorBoundary from "./ui/components/ErrorBoundary";
import "./index.css";

installGlobalErrorHandlers();

createRoot(document.getElementById("root")).render(
  <>
    <Analytics />
    <SpeedInsights />
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </>
);
