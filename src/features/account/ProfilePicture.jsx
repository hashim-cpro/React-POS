import profilePlaceholder from "../../assets/ProfilePlaceholder.svg";

const sizes = {
  small: "h-8 w-8",
  medium: "h-[70px] w-[70px]",
  large: "h-16 w-16",
};

const BLANK_IMAGE = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>";

export default function ProfilePicture({ url, size = "medium" }) {
  const className = `rounded-full object-cover] ${sizes[size]} `;

  if (url === "") return <img src={profilePlaceholder} className={className} />;

  return (
    <img
      src={url}
      alt="Profile"
      className={className}
      loading="lazy"
      onError={(event) => {
        event.target.onerror = null;
        event.target.src = BLANK_IMAGE;
      }}
    />
  );
}
