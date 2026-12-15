import { differenceInCalendarDays } from "date-fns";
import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import { findPage } from "../../app/navigation";
import Button from "../../components/Button";
import { changeFields } from "../../data/workspace/fieldCommands";
import useNow from "../../hooks/useNow";
import useToast from "../../hooks/useToast";
import { formatDay } from "../../lib/format";
import { fieldDeleted, fieldRestored, selectDeletedFields } from "../views/fieldsSlice";
import SettingRow from "./SettingRow";
import SettingsSection from "./SettingsSection";

const KEEP_DAYS = 30;

export default function FieldsSettings() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const now = useNow();
  const deleted = useSelector(selectDeletedFields).filter((field) => differenceInCalendarDays(now, new Date(field.deletedAt)) < KEEP_DAYS);

  const restore = (field) => {
    dispatch(changeFields(fieldRestored(field.id)));
    showToast({ message: `Restored ${field.name}`, actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(changeFields(fieldDeleted(field.id))) }] });
  };

  return (
    <SettingsSection id="deleted-fields" title="Deleted fields" description={`Fields you delete are hidden from every view and kept here for ${KEEP_DAYS} days.`}>
      {deleted.map((field) => (
        <SettingRow
          key={field.id}
          title={field.name}
          description={`${findPage(field.page)?.label ?? field.page} · ${formatDay(field.deletedAt)} · ${KEEP_DAYS - differenceInCalendarDays(now, new Date(field.deletedAt))} days left`}
        >
          <Button size="sm" onClick={() => restore(field)}>
            Restore
          </Button>
        </SettingRow>
      ))}
      {deleted.length === 0 && <p className="border-t px-4 py-6 text-center font-sans text-body-sm text-text-muted">No deleted fields in the last {KEEP_DAYS} days.</p>}
    </SettingsSection>
  );
}
