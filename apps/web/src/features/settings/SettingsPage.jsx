import { useEffect } from "react";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { Navigate, useLocation, useParams } from "react-router-dom";
import Page from "../../components/Page";
import TextLink from "../../components/TextLink";
import useShellBreakpoint from "../../layout/useShellBreakpoint";
import { DEFAULT_SECTION_ID, findSettingsSection } from "./settingsSections";
import SettingsNav from "./SettingsNav";

const FOCUSABLE = "input, select, button, [tabindex='0']";

export default function SettingsPage() {
  const { "*": rest = "" } = useParams();
  const { hash } = useLocation();
  const twoPane = useShellBreakpoint("lg");
  const section = findSettingsSection(rest.split("/")[0]);

  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.querySelector(FOCUSABLE)?.focus({ preventScroll: true });
  }, [hash, section]);

  if (!section && twoPane) return <Navigate to={`/settings/${DEFAULT_SECTION_ID}`} replace />;

  const Section = section?.component;

  return (
    <Page className="@lg:flex-row @lg:items-start">
      {(twoPane || !section) && <SettingsNav current={section?.id} />}
      {Section && (
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {!twoPane && (
            <TextLink to="/settings" className="inline-flex items-center gap-1 self-start">
              <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
              Settings
            </TextLink>
          )}
          <Section />
        </div>
      )}
    </Page>
  );
}
