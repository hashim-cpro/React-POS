import { useEffect } from "react";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useSelector } from "react-redux";
import { Navigate, useLocation, useParams } from "react-router-dom";
import Page from "../../components/Page";
import TextLink from "../../components/TextLink";
import useMediaQuery from "../../hooks/useMediaQuery";
import { selectStoreResolving } from "../stores/storesSlice";
import { DEFAULT_SECTION_ID, selectSettingsSections } from "./settingsSections";
import SettingsNav from "./SettingsNav";

const FOCUSABLE = "input, select, button, [tabindex='0']";

export default function SettingsPage() {
  const { "*": rest = "" } = useParams();
  const { hash } = useLocation();
  const twoPane = useMediaQuery("(min-width: 840px)");
  const sections = useSelector(selectSettingsSections);
  const resolving = useSelector(selectStoreResolving);
  const wantedId = rest.split("/")[0];
  const section = sections.find((entry) => entry.id === wantedId);

  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.querySelector(FOCUSABLE)?.focus({ preventScroll: true });
  }, [hash, section]);

  if (!section && (twoPane || wantedId) && !resolving) return <Navigate to={`/settings/${DEFAULT_SECTION_ID}`} replace />;

  const Section = section?.component;

  return (
    <Page className="lg:flex-row lg:items-start">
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
