import Dialog from "../../components/Dialog";
import CreateStoreForm from "./CreateStoreForm";

export default function CreateStoreDialog({ onClose }) {
  return (
    <Dialog title="New store" description="You'll own it and can invite your team." onClose={onClose}>
      <CreateStoreForm onCreated={onClose} />
    </Dialog>
  );
}
