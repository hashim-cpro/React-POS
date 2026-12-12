import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import useAsync from "../../hooks/useAsync";
import { profilePictureChanged, selectProfilePictureId } from "./accountSlice";
import ImagePreview from "./ImagePreview";
import { ACCEPTED_IMAGE_TYPES, uploadProfilePicture, validateImage } from "./profilePictureStorage";

export default function ImageUploader() {
  const dispatch = useDispatch();
  const currentId = useSelector(selectProfilePictureId);
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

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
    dispatch(profilePictureChanged(picture));
    setFile(null);
    fileInputRef.current.value = "";
  });

  const error = select.error || upload.error;

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center">
        <ImagePreview url={previewUrl} />
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          onChange={(event) => event.target.files[0] && select.run(event.target.files[0])}
          className="hidden"
          id="profile-picture-input"
        />
        <label htmlFor="profile-picture-input" className="btn btn-secondary mt-4 cursor-pointer">
          Select Image
        </label>
      </div>

      {error && <div className="text-error text-sm text-center">{error}</div>}

      {file && (
        <div className="flex justify-center">
          <Button onClick={() => upload.run()} disabled={upload.loading}>
            {upload.loading ? "Uploading..." : "Upload Picture"}
          </Button>
        </div>
      )}
    </div>
  );
}
