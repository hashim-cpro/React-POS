import { Fragment } from "react";
import { useSelector } from "react-redux";
import { TILL_PAGE_ID } from "../../app/navigation";
import PhoneBarSlot from "./PhoneBarSlot";
import { selectNavigationEntries, selectPhoneSlotChoices, selectPhoneSlotEntries } from "./navigationSlice";
import useNavigationChanges from "./useNavigationChanges";

const FAB_POSITION = 2;

export default function PhoneBarSlots() {
  const slots = useSelector(selectPhoneSlotEntries);
  const choices = useSelector(selectPhoneSlotChoices);
  const till = useSelector(selectNavigationEntries).find((entry) => entry.kind === "page" && entry.id === TILL_PAGE_ID);
  const changes = useNavigationChanges();

  return (
    <div className="flex gap-1.5 rounded-lg border bg-surface-sunken p-2">
      {slots.map((entry, index) => (
        <Fragment key={index}>
          {index === FAB_POSITION && <PhoneBarSlot entry={till} fixed />}
          <PhoneBarSlot entry={entry} choices={choices} onChange={(choice) => changes.setPhoneSlot(index, choice)} />
        </Fragment>
      ))}
    </div>
  );
}
