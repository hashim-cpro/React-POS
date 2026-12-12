import { useState } from "react";
import { useDispatch } from "react-redux";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Form from "../../components/Form";
import FormField from "../../components/FormField";
import PasswordInput from "../../components/PasswordInput";
import useAsync from "../../hooks/useAsync";
import useForm from "../../hooks/useForm";
import { registerAccount, requestPasswordRecovery } from "./authApi";
import { signIn } from "./authSlice";

const MODES = {
  signin: { submit: "Login", prompt: "Don't have an account?", switchTo: "signup", switchLabel: "Sign Up" },
  signup: { submit: "Sign Up", prompt: "Already have an account?", switchTo: "signin", switchLabel: "Login" },
};

export default function CredentialsForm({ mode, onModeChange, onSignedIn, onRegistered }) {
  const dispatch = useDispatch();
  const { values, field } = useForm({ name: "", email: "", password: "" });
  const [notice, setNotice] = useState("");
  const copy = MODES[mode];

  const submit = useAsync(async () => {
    if (mode === "signin") {
      await dispatch(signIn(values)).unwrap();
      onSignedIn();
    } else {
      onRegistered({ ...values, userId: await registerAccount(values) });
    }
  });

  const recover = useAsync(async () => {
    if (!values.email) throw new Error("Enter your email first");
    await requestPasswordRecovery(values.email);
    setNotice(`A recovery link was sent to ${values.email}`);
  });


  const error = submit.error || recover.error;

  return (
    <Form onSubmit={submit.run} className="w-full max-w-sm space-y-4">
      {error && <Alert>{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}
      {mode === "signup" && <FormField label="Username" required autoComplete="name" {...field("name")} />}
      <FormField label="Email" type="email" required autoComplete="email" {...field("email")} />
      <FormField label="Password" as={PasswordInput} required autoComplete={mode === "signin" ? "current-password" : "new-password"} {...field("password")} />
      {mode === "signin" && (
        <Button variant="link" size="sm" className="px-0" loading={recover.loading} onClick={() => recover.run()}>
          Forgot Password?
        </Button>
      )}
      <Button type="submit" block loading={submit.loading}>
        {copy.submit}
      </Button>
      <p className="text-center text-sm">
        {copy.prompt}{" "}
        <Button variant="link" size="sm" className="px-0" onClick={() => onModeChange(copy.switchTo)}>
          {copy.switchLabel}
        </Button>
      </p>
    </Form>
  );
}
