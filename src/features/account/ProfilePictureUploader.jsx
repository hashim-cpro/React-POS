import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowUpTrayIcon, PhotoIcon } from "@heroicons/react/24/outline";
import Alert from "../../components/Alert";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import useAsync from "../../hooks/useAsync";
import { profilePictureChanged, selectProfilePictureId, selectProfilePictureUrl } from "./accountSlice";
import { ACCEPTED_IMAGE_TYPES, uploadProfilePicture, validateImage } from "./profilePicture";

export default function ProfilePictureUploader() {
  const dispatch = useDispatch();
  const currentUrl = useSelector(selectProfilePictureUrl);
  const currentId = useSelector(selectProfilePictureId);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const select = useAsync(async (selected) => {
    await validateImage(selected);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  });

  const upload = useAsync(async () => {
    dispatch(profilePictureChanged(await uploadProfilePicture(file, currentId)));
    setFile(null);
    setPreviewUrl(null);
  });

  const error = select.error || upload.error;

  return (
    <div className="flex flex-col items-center gap-4">
      <Avatar src={previewUrl ?? currentUrl} size="lg" />
      <div className="flex gap-2">
        <Button as="label" variant="secondary" icon={PhotoIcon} className="cursor-pointer">
          Select Image
          <input
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            className="hidden"
            onChange={(event) => event.target.files[0] && select.run(event.target.files[0])}
          />
        </Button>
        {file && (
          <Button icon={ArrowUpTrayIcon} loading={upload.loading} onClick={() => upload.run()}>
            Upload Picture
          </Button>
        )}
      </div>
      {error && <Alert className="w-full text-center">{error}</Alert>}
    </div>
  );
}
