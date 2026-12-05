import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { UiProvider } from "./ui/UiProvider";
import App from "./App.jsx";
import "./index.css";

// BrowserRouter : active la navigation par URL
// AuthProvider  : rend l'utilisateur connecté disponible partout (useAuth)
// UiProvider    : boîtes de confirmation et notifications (useUi)
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <UiProvider>
          <App />
        </UiProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
