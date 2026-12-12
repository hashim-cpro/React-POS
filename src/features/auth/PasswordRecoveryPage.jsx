import { useSearchParams } from "react-router-dom";
import Form from "../../components/Form";
import useForm from "../../hooks/useForm";
import { completePasswordRecovery } from "./authApi";

export default function PasswordRecoveryPage() {
  const [params] = useSearchParams();
  const { values, field } = useForm({ password: "", confirmPassword: "" });

  const reset = async () => {
    if (values.password !== values.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    try {
      await completePasswordRecovery({ userId: params.get("userId"), secret: params.get("secret"), password: values.password });
      window.location.href = "/";
    } catch (error) {
      console.error(error);
      alert("Error resetting password");
    }
  };

  return (
    <div>
      <h1>Password Recovery</h1>
      <Form onSubmit={reset}>
        <label>Enter new password</label>
        <input type="password" placeholder="something strong" className="block" {...field("password")} />
        <label>Confirm new password</label>
        <input type="password" placeholder="something you won't forget" className="block" {...field("confirmPassword")} />
        <button type="submit">Reset Password</button>
      </Form>
      Make sure that you remeber it, because you will need it to login
    </div>
  );
}
