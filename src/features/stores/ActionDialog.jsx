import Alert from "../../components/Alert";
import Dialog from "../../components/Dialog";
import useAsync from "../../hooks/useAsync";

export default function ActionDialog({ title, description, submitLabel, size, onSubmit, onClose, children }) {
  const { run, loading, error } = useAsync(async () => {
    await onSubmit();
    onClose();
  });

  return (
    <Dialog title={title} description={description} size={size} submitLabel={submitLabel} submitting={loading} onSubmit={() => run()} onClose={onClose}>
      {error && <Alert>{error}</Alert>}
      {children}
    </Dialog>
  );
}
