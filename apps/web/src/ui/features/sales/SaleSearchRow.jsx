import { forwardRef } from "react";
import { useDispatch } from "react-redux";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import { appearanceChanged } from "../settings/appearanceSlice";
import { cameraScanSupported } from "./camera";
import ScanSearch from "./ScanSearch";

const placeholderFor = (touch, focusMode) =>
  touch ? "Search products" : focusMode ? "Scan or search" : "Scan a barcode or type a product name";

const SaleSearchRow = forwardRef(function SaleSearchRow({ entry, touch, scannerSeen, focusMode, onCamera }, ref) {
  const dispatch = useDispatch();

  return (
    <div className="flex items-center gap-2 focused:gap-3">
      <ScanSearch
        ref={ref}
        entry={entry}
        touch={touch}
        scannerSeen={scannerSeen}
        placeholder={placeholderFor(touch, focusMode)}
        className="relative min-w-0 flex-1"
      />
      {touch && cameraScanSupported() && (
        <Button variant="primary" size="lg" icon={QrCodeIcon} aria-label="Scan with camera" onClick={onCamera} />
      )}
      {focusMode && (
        <Button size="lg" shortcut={shortcuts.focusMode} onClick={() => dispatch(appearanceChanged({ focusMode: false }))}>
          Exit focus
        </Button>
      )}
    </div>
  );
});

export default SaleSearchRow;
