import type { Engine } from "@orderup/sync";
import { REJECTIONS_TABLE } from "@orderup/sync";
import { useEngine, useLiveQuery, useSyncStatus } from "@orderup/sync/react";
import { AppText } from "../components/AppText.tsx";
import { Button } from "../components/Button.tsx";
import { Card } from "../components/Card.tsx";
import { formatDateTime } from "../lib/dates.ts";
import { syncHeadline } from "../lib/syncHeadline.ts";

const REJECTION_TABLES = [REJECTIONS_TABLE];

const loadRejections = (engine: Engine) => engine.rejections();

export const SyncStatusCard = () => {
  const engine = useEngine();
  const status = useSyncStatus();
  const rejections = useLiveQuery(loadRejections, REJECTION_TABLES, []);

  return (
    <Card>
      <AppText variant="title3" tone={status.online ? "success" : "warning"}>
        {syncHeadline(status)}
      </AppText>
      <AppText tone="secondary">{status.lastSyncedAt ? `Last synced ${formatDateTime(status.lastSyncedAt)}` : "Not synced yet"}</AppText>
      {status.lastError ? <AppText tone="danger">{status.lastError}</AppText> : null}
      {(rejections.data ?? []).map((rejection) => (
        <AppText key={rejection.id} tone="danger">
          {`Needs attention (${rejection.table}): ${rejection.problems.join(" ")}`}
        </AppText>
      ))}
      <Button label={status.syncing ? "Syncing…" : "Sync now"} variant="primary" onPress={() => void engine.syncNow()} disabled={status.syncing} />
    </Card>
  );
};
