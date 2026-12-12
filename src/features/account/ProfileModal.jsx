import DetailRow from "../../components/DetailRow";
import Modal from "../../components/Modal";
import ProfilePictureUploader from "./ProfilePictureUploader";

export default function ProfileModal({ user, onClose }) {
  return (
    <Modal title="Profile Settings" size="sm" onClose={onClose}>
      <div className="space-y-6">
        <ProfilePictureUploader />
        <div className="space-y-2">
          <DetailRow label="Name" value={user.name} />
          <DetailRow label="Email" value={user.email} />
        </div>
      </div>
    </Modal>
  );
}
