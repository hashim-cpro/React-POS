import { useEffect } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ErrorBoundary from "../components/ErrorBoundary";
import ToastProvider from "../components/ToastProvider";
import { keepPurchaseDraft } from "../data/drafts/purchaseDraft";
import { EngineProvider } from "@orderup/sync/react";
import { engine } from "../data/engine";
import { startData } from "../data/start";
import { restoreSession } from "../features/auth/authSlice";
import PasswordRecoveryPage from "../features/auth/PasswordRecoveryPage";
import AppShell from "../layout/AppShell";
import { store } from "../store";
import AppearanceProvider from "../theme/AppearanceProvider";
import { navigation } from "./navigation";
import { pages } from "./routes";
import { splashOut } from "./splash";

export default function App() {
  useEffect(() => {
    const stopDraft = keepPurchaseDraft(store);
    const started = startData(store).catch((error) => console.error("The local database could not start", error));
    store.dispatch(restoreSession());
    splashOut();
    return () => {
      stopDraft();
      started.then((disconnect) => disconnect?.());
    };
  }, []);

  return (
    <Provider store={store}>
      <EngineProvider engine={engine}>
      <AppearanceProvider>
        <ToastProvider>
          <BrowserRouter>
            <ErrorBoundary>
              <Routes>
                <Route element={<AppShell />}>
                  {navigation.map(({ path }) => {
                    const Page = pages[path];
                    return <Route key={path} path={path === "/" ? path : `${path}/*`} element={<Page />} />;
                  })}
                </Route>
                <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ErrorBoundary>
          </BrowserRouter>
        </ToastProvider>
      </AppearanceProvider>
      </EngineProvider>
    </Provider>
  );
}
