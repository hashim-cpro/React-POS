import imageCompression from "browser-image-compression";
import { ID } from "appwrite";
import { appwriteConfig, storage } from "../../services/appwrite";

const MAX_BYTES = 5 * 1024 * 1024;
const MIN_DIMENSION = 200;
const PREVIEW_DIMENSION = 400;
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

export const ACCEPTED_IMAGE_TYPES = ACCEPTED_TYPES.join(",");

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image file"));
    };
    image.src = url;
  });

export const validateImage = async (file) => {
  if (file.size > MAX_BYTES) throw new Error("File size must be less than 5MB");
  if (!ACCEPTED_TYPES.includes(file.type)) throw new Error("Only JPG and PNG files are allowed");
  const image = await loadImage(file);
  if (image.width < MIN_DIMENSION || image.height < MIN_DIMENSION) {
    throw new Error(`Image must be at least ${MIN_DIMENSION}x${MIN_DIMENSION} pixels`);
  }
};

export const profilePictureUrl = (id) => String(storage.getFilePreview(appwriteConfig.profilePicturesBucketId, id, PREVIEW_DIMENSION, PREVIEW_DIMENSION));

export const uploadProfilePicture = async (file, previousId) => {
  const bucketId = appwriteConfig.profilePicturesBucketId;
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: MIN_DIMENSION,
    useWebWorker: true,
    fileType: "image/jpeg",
  });
  const id = ID.unique();
  await storage.createFile(bucketId, id, new File([compressed], file.name, { type: compressed.type }));
  if (previousId) await storage.deleteFile(bucketId, previousId).catch(() => undefined);
  return { id, url: profilePictureUrl(id) };
};
