import { useDispatch } from "react-redux";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Spinner from "../../components/Spinner";
import TextField from "../../components/TextField";
import TextLink from "../../components/TextLink";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import { registerAccount, requestPasswordRecovery } from "./authApi";
import { signIn } from "./authSlice";
import PasswordField from "./PasswordField";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CredentialsForm({ mode, submitting, run, onModeChange, onSignedIn, onRegistered }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const { values, field } = useForm({ name: "", email: "", password: "" });
  const isLogin = mode === "signin";

  const submit = () =>
    run(async () => {
      if (isLogin) {
        await dispatch(signIn(values)).unwrap();
        onSignedIn();
      } else {
        onRegistered({ ...values, tokenId: await registerAccount(values) });
      }
    });

  const forgotPassword = () => {
    if (!EMAIL_PATTERN.test(values.email)) {
      showToast({ tone: "error", message: "Type your email above first, then ask for a reset link." });
      return;
    }
    requestPasswordRecovery(values.email);
    showToast({ message: `Sent a reset link to ${values.email}` });
  };

  return (
    <Form onSubmit={submit} className="flex flex-col gap-4">
      {!isLogin && <TextField label="Name" autoComplete="name" required {...field("name")} />}
      <TextField label="Email" type="email" autoComplete="email" required {...field("email")} />
      <PasswordField label="Password" autoComplete={isLogin ? "current-password" : "new-password"} required {...field("password")} />
      {isLogin && (
        <TextLink className="self-start" onClick={forgotPassword}>
          Forgot password?
        </TextLink>
      )}
      <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
        {submitting ? <Spinner /> : isLogin ? "Sign in" : "Create account"}
      </Button>
      <p className="text-center font-sans text-body-sm text-text-secondary">
        {isLogin ? "New to OrderUp? " : "Already have an account? "}
        <TextLink onClick={() => onModeChange(isLogin ? "signup" : "signin")}>{isLogin ? "Create an account" : "Sign in"}</TextLink>
      </p>
      {isLogin && (
        <TextLink className="self-center" onClick={() => onModeChange("staff")}>
          Staff? Sign in with your PIN
        </TextLink>
      )}
    </Form>
  );
}
