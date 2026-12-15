import { useState } from "react";
import { AppText } from "../components/AppText.tsx";
import { Button } from "../components/Button.tsx";
import { Card } from "../components/Card.tsx";
import { TextField } from "../components/TextField.tsx";
import { useSession } from "../session/useSession.ts";
import { useSubmit } from "./useSubmit.ts";

export const AccountCard = () => {
  const { client, user, signIn, signOut } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const signingIn = useSubmit(() => signIn(email, password));
  const signingOut = useSubmit(signOut);

  if (user) {
    return (
      <Card>
        <AppText variant="title3">{user.name || user.email}</AppText>
        <AppText tone="secondary">{user.email}</AppText>
        {signingOut.problem ? <AppText tone="danger">{signingOut.problem}</AppText> : null}
        <Button label={signingOut.busy ? "Signing out…" : "Sign out"} onPress={signingOut.submit} disabled={signingOut.busy} />
      </Card>
    );
  }

  return (
    <Card>
      <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="username" />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType="password" />
      {signingIn.problem ? <AppText tone="danger">{signingIn.problem}</AppText> : null}
      {client ? null : (
        <AppText variant="caption" tone="muted">
          Save the server address and project first.
        </AppText>
      )}
      <Button label={signingIn.busy ? "Signing in…" : "Sign in"} variant="primary" onPress={signingIn.submit} disabled={signingIn.busy || !client} />
    </Card>
  );
};
