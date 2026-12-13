import { useSelector } from "react-redux";
import { selectCan } from "./storesSlice";

export default function useCan(capability) {
  return useSelector((state) => !capability || selectCan(state, capability));
}
