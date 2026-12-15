import { useState } from "react";
import { AppText } from "../components/AppText.tsx";
import { Button } from "../components/Button.tsx";
import { Card } from "../components/Card.tsx";
import { TextField } from "../components/TextField.tsx";
import { useSession } from "../session/useSession.ts";
import { useSubmit } from "./useSubmit.ts";

export const ServerForm = () => {
  const { settings, saveSettings } = useSession();
  const [endpoint, setEndpoint] = useState(settings.endpoint);
  const [projectId, setProjectId] = useState(settings.projectId);
  const { busy, problem, submit } = useSubmit(() => saveSettings({ endpoint, projectId }));

  return (
    <Card>
      <TextField label="Server address" value={endpoint} onChangeText={setEndpoint} placeholder="https://khata.example.com/v1" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
      <TextField label="Project ID" value={projectId} onChangeText={setProjectId} autoCapitalize="none" autoCorrect={false} />
      {problem ? <AppText tone="danger">{problem}</AppText> : null}
      <Button label={busy ? "Saving…" : "Save server"} onPress={submit} disabled={busy} />
    </Card>
  );
};
