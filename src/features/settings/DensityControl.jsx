import { useDispatch, useSelector } from "react-redux";
import SegmentedControl from "../../components/SegmentedControl";
import { appearanceChanged, selectAppearance } from "./appearanceSlice";
import { DENSITIES } from "./appearanceOptions";

export default function DensityControl() {
  const dispatch = useDispatch();
  const { density } = useSelector(selectAppearance);
  const shown = density === "auto" ? document.documentElement.dataset.density : density;
  return <SegmentedControl size="sm" label="Density" options={DENSITIES} value={shown} onChange={(value) => dispatch(appearanceChanged({ density: value }))} />;
}
