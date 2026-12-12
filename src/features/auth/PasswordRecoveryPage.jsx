import { useSearchParams, useNavigate } from "react-router-dom";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Card from "../../components/Card";
import FormField from "../../components/FormField";
import Logo from "../../components/Logo";
import PasswordInput from "../../components/PasswordInput";
import Text from "../../components/Text";
import useAsync from "../../hooks/useAsync";
import useForm from "../../hooks/useForm";
import { completePasswordRecovery } from "./authApi";

export default function PasswordRecoveryPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { values, field } = useForm({ password: "", confirmPassword: "" });

  const reset = useAsync(async () => {
    if (values.password !== values.confirmPassword) throw new Error("Passwords do not match");
    await completePasswordRecovery({ userId: params.get("userId"), secret: params.get("secret"), password: values.password });
    navigate("/", { replace: true });
  });


  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <Form onSubmit={reset.run} className="space-y-4 p-2">
          <Logo className="justify-center" />
          <Text as="h1" variant="heading" className="text-center">
            Password Recovery
          </Text>
          {reset.error && <Alert>{reset.error}</Alert>}
          <FormField label="New password" as={PasswordInput} required autoComplete="new-password" {...field("password")} />
          <FormField label="Confirm new password" as={PasswordInput} required autoComplete="new-password" {...field("confirmPassword")} />
          <Text variant="caption">Make sure you remember it — you will need it to log in.</Text>
          <Button type="submit" block loading={reset.loading}>
            Reset Password
          </Button>
        </Form>
      </Card>
    </main>
  );
}
