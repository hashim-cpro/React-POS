import { useDispatch } from "react-redux";
import Form from "../../components/Form";
import useForm from "../../hooks/useForm";
import { registerAccount, requestPasswordRecovery } from "./authApi";
import { signIn } from "./authSlice";
import PasswordPillField from "./PasswordPillField";
import PillButton from "./PillButton";
import PillField from "./PillField";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CredentialsForm({ mode, submitting, run, onModeChange, onSignedIn, onRegistered }) {
  const dispatch = useDispatch();
  const { values, field } = useForm({ name: "", email: "", password: "" });
  const isLogin = mode === "signin";

  const submit = () =>
    run(async () => {
      if (isLogin) {
        await dispatch(signIn(values)).unwrap();
        onSignedIn();
      } else {
        onRegistered({ ...values, userId: await registerAccount(values) });
      }
    });

  const forgotPassword = () => {
    if (EMAIL_PATTERN.test(values.email)) requestPasswordRecovery(values.email);
    else alert("Please add a valid email!");
  };

  return (
    <Form onSubmit={submit} className="space-y-4 w-full">
      {!isLogin && <PillField label="Username" required {...field("name")} />}
      <PillField label="Email" type="email" required {...field("email")} />
      <PasswordPillField label="Password" required onForgotPassword={isLogin ? forgotPassword : undefined} {...field("password")} />
      <div className="flex items-center justify-center">
        <PillButton loading={submitting}>{isLogin ? "Login" : "Sign Up"}</PillButton>
      </div>
      <div className="text-center mt-4">
        <button type="button" className="text-sm text-text-primary" onClick={() => onModeChange(isLogin ? "signup" : "signin")}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <b className="text-accent-primary font-medium hover:text-accent-primary-hover">{isLogin ? "Sign Up" : "Login"}</b>
        </button>
      </div>
    </Form>
  );
}
