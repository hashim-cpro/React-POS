import { useEffect } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ErrorBoundary from "../components/ErrorBoundary";
import ToastProvider from "../components/ToastProvider";
import { restoreSession } from "../features/auth/authSlice";
import PasswordRecoveryPage from "../features/auth/PasswordRecoveryPage";
import CapabilityRoute from "../features/stores/CapabilityRoute";
import AppShell from "../layout/AppShell";
import { store } from "../store";
import AppearanceProvider from "../theme/AppearanceProvider";
import { navigation } from "./navigation";
import { pages } from "./routes";
import { splashOut } from "./splash";

export default function App() {
  useEffect(() => {
    store.dispatch(restoreSession());
    splashOut();
  }, []);

  return (
    <Provider store={store}>
      <AppearanceProvider>
        <ToastProvider>
          <BrowserRouter>
            <ErrorBoundary>
              <Routes>
                <Route element={<AppShell />}>
                  {navigation.map(({ path, capability }) => {
                    const Page = pages[path];
                    return (
                      <Route
                        key={path}
                        path={path === "/" ? path : `${path}/*`}
                        element={
                          <CapabilityRoute capability={capability}>
                            <Page />
                          </CapabilityRoute>
                        }
                      />
                    );
                  })}
                </Route>
                <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ErrorBoundary>
          </BrowserRouter>
        </ToastProvider>
      </AppearanceProvider>
    </Provider>
  );
}
