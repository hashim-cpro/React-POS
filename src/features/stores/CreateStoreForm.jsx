import { useDispatch } from "react-redux";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Spinner from "../../components/Spinner";
import TextField from "../../components/TextField";
import useAsync from "../../hooks/useAsync";
import useForm from "../../hooks/useForm";
import { createStore } from "./storeActions";

export default function CreateStoreForm({ onCreated }) {
  const dispatch = useDispatch();
  const { values, field } = useForm({ name: "", currency: "" });
  const { run, loading, error } = useAsync(async () => {
    await dispatch(createStore({ name: values.name.trim(), currency: values.currency.trim().toUpperCase() }));
    onCreated?.();
  });

  return (
    <Form onSubmit={() => run()} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      <TextField label="Store name" autoFocus required maxLength={128} {...field("name")} />
      <TextField label="Currency" hint="Like USD or PKR" maxLength={8} {...field("currency")} />
      <Button type="submit" variant="primary" size="lg" block disabled={loading}>
        {loading ? <Spinner /> : "Create store"}
      </Button>
    </Form>
  );
}
