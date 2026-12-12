import { navigation } from "../app/navigation";
import logoIcon from "../assets/icon.svg";
import logoText from "../assets/order-up.svg";
import NavItem from "./NavItem";

export default function Sidebar() {
  return (
    <div className="bg-bg-secondary flex sm:block sm:w-[140px] sm:h-[calc(100%-8px)] w-[calc(100%-10px)] h-[50px] sm:flex-col flex-row justify-between items-center flex-shrink-0 sm:m-[4px_5px] sm:rounded-[10px] rounded-[6px] shadow fixed sm:static top-[5px] left-[5px] z-20">
      <div className="m-[0_0_0_-15px] sm:m-0 cursor-pointer">
        <a href="/" className="flex items-center justify-center sm:flex-col scale-75 sm:scale-100">
          <img src={logoIcon} alt="Icon" className="m-[-10px_0_0_0] sm:m-0" />
          <img src={logoText} alt="OrderUp" className="sm:h-[25px] h-[30px]" />
        </a>
      </div>
      <nav className="flex items-center sm:justify-center justify-around sm:flex-col flex-row flex-1 sm:m-[15px_0] m-0 fixed sm:static bottom-[5px] left-[5px] w-[calc(100%-10px)] sm:w-[140px] h-[75px] sm:h-auto bg-bg-secondary sm:rounded-[10px] rounded-[6px] sm:shadow-none shadow z-10">
        {navigation.map((item, index) => (
          <NavItem key={item.path} {...item} first={index === 0} />
        ))}
      </nav>
    </div>
  );
}
