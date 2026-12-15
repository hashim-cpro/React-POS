import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PhotoIcon } from "@heroicons/react/24/outline";
import Alert from "../../components/Alert";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import { changeAccount } from "../../data/workspace/accountCommands";
import useAsync from "../../hooks/useAsync";
import { profilePictureChanged, selectProfilePictureId, selectProfilePictureUrl } from "./accountSlice";
import { ACCEPTED_IMAGE_TYPES, uploadProfilePicture, validateImage } from "./profilePictureStorage";

export default function ImageUploader({ name }) {
  const dispatch = useDispatch();
  const currentId = useSelector(selectProfilePictureId);
  const currentUrl = useSelector(selectProfilePictureUrl);
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(currentUrl);

  const select = useAsync(async (selected) => {
    try {
      await validateImage(selected);
    } catch (error) {
      fileInputRef.current.value = "";
      throw error;
    }
    setPreviewUrl(URL.createObjectURL(selected));
    setFile(selected);
  });

  const upload = useAsync(async () => {
    const picture = await uploadProfilePicture(file, currentId);
    setPreviewUrl(picture.url);
    dispatch(changeAccount(profilePictureChanged(picture)));
    setFile(null);
    fileInputRef.current.value = "";
  });

  const error = select.error || upload.error;

  return (
    <div className="flex flex-col items-center gap-3">
      <Avatar url={previewUrl} name={name} size="lg" />
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        onChange={(event) => event.target.files[0] && select.run(event.target.files[0])}
        className="hidden"
      />
      <div className="flex gap-2">
        <Button icon={PhotoIcon} size="sm" onClick={() => fileInputRef.current.click()}>
          Choose picture
        </Button>
        {file && (
          <Button variant="primary" size="sm" onClick={() => upload.run()} disabled={upload.loading}>
            {upload.loading ? "Uploading…" : "Save picture"}
          </Button>
        )}
      </div>
      {error && <Alert className="w-full">{error}</Alert>}
    </div>
  );
}
