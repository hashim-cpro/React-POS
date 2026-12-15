import Dialog from "../../components/Dialog";
import ImageUploader from "./ImageUploader";
import ProfileField from "./ProfileField";

export default function ProfileDialog({ user, onClose }) {
  return (
    <Dialog title="Profile" onClose={onClose}>
      <ImageUploader name={user.name} />
      <ProfileField label="Name" value={user.name} />
      <ProfileField label="Email" value={user.email} />
    </Dialog>
  );
}
