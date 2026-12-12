import Alert from "./Alert";
import Button from "./Button";
import Form from "./Form";
import Modal from "./Modal";

export default function FormModal({ title, size, error, submitLabel, onSubmit, onClose, children }) {
  return (
    <Modal title={title} size={size} onClose={onClose}>
      <Form onSubmit={onSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {children}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </Form>
    </Modal>
  );
}
