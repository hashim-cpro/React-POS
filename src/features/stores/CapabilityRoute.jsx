import { Navigate } from "react-router-dom";
import { TILL_PATH } from "../settings/navigationSlice";
import useCan from "./useCan";

export default function CapabilityRoute({ capability, children }) {
  return useCan(capability) ? children : <Navigate to={TILL_PATH} replace />;
}
