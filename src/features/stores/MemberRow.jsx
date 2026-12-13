import { useSelector } from "react-redux";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Select from "../../components/Select";
import SettingRow from "../settings/SettingRow";
import { OWNER_PRESET, presetOptions } from "./capabilities";
import { selectPresets } from "./storesSlice";
import useStoreAction from "./useStoreAction";

const memberDetail = (member) => (member.kind === "staff" ? `@${member.username} · PIN login` : member.email);

export default function MemberRow({ member, onAccess, onRemove }) {
  const presets = useSelector(selectPresets);
  const act = useStoreAction();
  const owner = member.preset === OWNER_PRESET;
  const active = member.status === "active";
  const memberId = member.$id;
  const setStatus = (status) => act("updateMember", { memberId, status });

  const toggleStatus = () =>
    act("updateMember", { memberId, status: active ? "disabled" : "active" }, {
      message: active ? `Turned off ${member.name}` : `Turned on ${member.name}`,
      undo: () => setStatus(active ? "active" : "disabled"),
    });

  return (
    <SettingRow title={member.name} description={memberDetail(member)}>
      {member.lockedAt && <Badge tone="danger">Locked</Badge>}
      {!active && <Badge tone="warning">Off</Badge>}
      {owner ? (
        <Badge tone="accent">Owner</Badge>
      ) : (
        <>
          <Select
            size="sm"
            aria-label={`${member.name}'s role`}
            className="w-[140px]"
            options={presetOptions(presets)}
            value={member.preset}
            onChange={(event) => act("updateMember", { memberId, preset: event.target.value }, { message: `Changed ${member.name}'s role` })}
          />
          <Button size="sm" onClick={() => onAccess(member)}>
            Access
          </Button>
          {member.lockedAt && (
            <Button size="sm" onClick={() => act("unlockMember", { memberId }, { message: `Unlocked ${member.name}` })}>
              Unlock
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={toggleStatus}>
            {active ? "Turn off" : "Turn on"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onRemove(member)}>
            Remove
          </Button>
        </>
      )}
    </SettingRow>
  );
}
