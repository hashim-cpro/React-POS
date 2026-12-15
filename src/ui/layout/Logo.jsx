import { Link } from "react-router-dom";
import mark from "../../assets/icon.svg";
import wordmark from "../../assets/order-up.svg";

export default function Logo() {
  return (
    <Link to="/" className="flex flex-col items-center gap-0.5 rounded-md pb-2 pt-1" aria-label="OrderUp home">
      <img src={mark} alt="" className="h-[41px] w-10 lg:h-[58px] lg:w-[57px] focused:h-[41px] focused:w-10" />
      <span
        className="wordmark hidden aspect-[94/21] h-[25px] bg-plum lg:block focused:hidden"
        style={{ "--wordmark": `url("${wordmark}")` }}
        aria-hidden="true"
      />
    </Link>
  );
}
