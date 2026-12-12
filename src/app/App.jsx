import { useEffect } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ErrorBoundary from "../components/ErrorBoundary";
import { restoreSession } from "../features/auth/authSlice";
import PasswordRecoveryPage from "../features/auth/PasswordRecoveryPage";
import AppShell from "../layout/AppShell";
import { store } from "../store";
import ThemeProvider from "../theme/ThemeProvider";
import { navigation } from "./navigation";

export default function App() {
  useEffect(() => {
    store.dispatch(restoreSession());
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <Routes>
              <Route element={<AppShell />}>
                {navigation.map(({ path, page: Page }) => (
                  <Route key={path} path={path} element={<Page />} />
                ))}
              </Route>
              <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ErrorBoundary>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}
