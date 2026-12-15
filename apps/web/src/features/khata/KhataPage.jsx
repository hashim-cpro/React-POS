import { useState } from "react";
import { useSelector } from "react-redux";
import Overlay from "../../components/Overlay";
import Page from "../../components/Page";
import useShellBreakpoint from "../../layout/useShellBreakpoint";
import { selectParties } from "../sales/salesSlice";
import ListView from "../views/ListView";
import useListView from "../views/useListView";
import { khataList } from "./khataList";
import PartyKhata from "./PartyKhata";

const NO_CONTEXT = {};

export default function KhataPage() {
  const parties = useSelector(selectParties);
  const listView = useListView(khataList, parties, NO_CONTEXT);
  const beside = useShellBreakpoint("xl");
  const [openId, setOpenId] = useState(null);
  const open = parties.find((party) => party.id === openId) ?? null;
  const close = () => setOpenId(null);
  const panel = open && <PartyKhata key={open.id} party={open} onClose={close} />;

  return (
    <Page className="@lg:min-h-0">
      <div className="flex flex-1 gap-4 @lg:min-h-0">
        <ListView listView={listView} onOpen={(party) => setOpenId(party.id)} emptyState={{ title: "No parties yet", meta: "Suppliers and customers appear here once you add them on a bill." }} />
        {beside && panel && <div className="flex min-h-0 w-[400px] shrink-0">{panel}</div>}
      </div>
      {!beside && panel && (
        <Overlay label="Khata" onClose={close} className="items-stretch justify-center p-0 md:p-4" panelClassName="flex h-full w-full max-w-[560px]">
          {panel}
        </Overlay>
      )}
    </Page>
  );
}
