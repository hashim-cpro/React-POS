import { useSelector } from "react-redux";
import bellIcon from "../assets/bell.svg";
import profileIcon from "../assets/ProfilePlaceholder.svg";
import dividerSvg from "../assets/line2.svg";
import { selectProfilePictureUrl } from "../features/account/accountSlice";

export default function TopBar({ onToggleAccount }) {
  const profilePictureUrl = useSelector(selectProfilePictureUrl);

  return (
    <div className="fixed sm:top-[12px] top-[7px] right-[5px] sm:right-[24px] sm:w-[116px] w-[95px] h-[46px] sm:bg-bg-secondary rounded-[10px] flex items-center justify-between px-2 py-1 sm:shadow z-20">
      <div
        className="w-[35px] h-[35px] flex items-center justify-center rounded-full hover:bg-hover-bg cursor-pointer relative"
        onClick={() => alert("Notifications go here, (working on it)")}
      >
        <span className="h-[10px] w-[10px] bg-accent-secondary absolute top-[5px] right-[8px] rounded-full" />
        <img src={bellIcon} alt="notifications icon" className="filter-icon" />
      </div>
      <img src={dividerSvg} alt="|" className="sm:inline-block hidden" />
      <span
        className="cursor-pointer border-bg-secondary hover:border-hover-bg border-[3px] rounded-full"
        onClick={onToggleAccount}
      >
        {profilePictureUrl === "" ? (
          <img src={profileIcon} alt="Profile Icon" className="h-[31px] border-[2px] border-accent-primary rounded-full" />
        ) : (
          <img src={profilePictureUrl} alt="Profile Picture" className="h-[32px] rounded-full" />
        )}
      </span>
    </div>
  );
}
