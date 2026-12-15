import { useSearchParams } from "react-router-dom";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Form from "../../components/Form";
import Spinner from "../../components/Spinner";
import useAsync from "../../hooks/useAsync";
import useForm from "../../hooks/useForm";
import { completePasswordRecovery } from "../../../engine";
import PasswordField from "./PasswordField";

export default function PasswordRecoveryPage() {
  const [params] = useSearchParams();
  const { values, field } = useForm({ password: "", confirmPassword: "" });
  const reset = useAsync(async () => {
    if (values.password !== values.confirmPassword) throw new Error("The two passwords don't match.");
    await completePasswordRecovery({ userId: params.get("userId"), secret: params.get("secret"), password: values.password });
    window.location.href = "/";
  });

  return (
    <main className="flex min-h-full items-center justify-center p-4">
      <Card className="w-full max-w-[400px]">
        <Form onSubmit={() => reset.run()} className="flex flex-col gap-4">
          <h1 className="font-sans text-title-1 text-text">Set a new password</h1>
          <p className="font-sans text-body-sm text-text-muted">You’ll use it the next time you sign in.</p>
          {reset.error && <Alert>{reset.error}</Alert>}
          <PasswordField label="New password" autoComplete="new-password" required {...field("password")} />
          <PasswordField label="Repeat new password" autoComplete="new-password" required {...field("confirmPassword")} />
          <Button type="submit" variant="primary" size="lg" block disabled={reset.loading}>
            {reset.loading ? <Spinner /> : "Save password"}
          </Button>
        </Form>
      </Card>
    </main>
  );
}
