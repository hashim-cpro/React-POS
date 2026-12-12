import CloseButton from "../../components/CloseButton";
import ImageUploader from "./ImageUploader";
import ProfileField from "./ProfileField";

export default function ProfileModal({ user, onClose }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-overlay/50" />
        <div className="relative bg-bg-secondary rounded-lg p-8 max-w-md w-full">
          <CloseButton onClick={onClose} className="absolute top-4 right-4" />
          <h2 className="text-2xl font-bold mb-6">Profile Settings</h2>
          <div className="space-y-6">
            <ImageUploader />
            <div className="space-y-4">
              <ProfileField label="Name" value={user.name} />
              <ProfileField label="Email" value={user.email} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
