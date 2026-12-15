import Badge from "../../components/Badge";
import Button from "../../components/Button";
import { formatDateTime } from "../../lib/format";
import SettingRow from "../settings/SettingRow";
import useStoreAction from "./useStoreAction";

const STATUS = {
  pending: { tone: "warning", label: "Waiting" },
  approved: { tone: "success", label: "Approved" },
  revoked: { tone: "neutral", label: "Removed" },
};

const deviceDetail = (device, local) =>
  [local && "This device", device.requestedBy && `Asked by @${device.requestedBy}`, device.lastSeenAt && `Last sign in ${formatDateTime(device.lastSeenAt)}`].filter(Boolean).join(" · ");

export default function DeviceRow({ device, local }) {
  const act = useStoreAction();
  const decide = (approve) => act("decideDevice", { deviceId: device.$id, approve }, { message: `${approve ? "Approved" : "Removed"} ${device.name}` });
  const { tone, label } = STATUS[device.status];

  return (
    <SettingRow title={device.name} description={deviceDetail(device, local)}>
      <Badge tone={tone}>{label}</Badge>
      {device.status !== "approved" && (
        <Button size="sm" variant="primary" onClick={() => decide(true)}>
          Approve
        </Button>
      )}
      {device.status !== "revoked" && (
        <Button size="sm" variant="ghost" onClick={() => decide(false)}>
          {device.status === "pending" ? "Reject" : "Remove"}
        </Button>
      )}
    </SettingRow>
  );
}
