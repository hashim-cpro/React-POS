import { useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Button";
import SettingsSection from "../settings/SettingsSection";
import { loadDevice } from "../auth/deviceStorage";
import DeviceRow from "./DeviceRow";
import RegisterDeviceDialog from "./RegisterDeviceDialog";
import { selectCurrentStore, selectDevices } from "./storesSlice";

export default function DevicesSettings() {
  const store = useSelector(selectCurrentStore);
  const devices = useSelector(selectDevices);
  const [registering, setRegistering] = useState(false);
  const [localDevice, setLocalDevice] = useState(loadDevice);
  const registeredHere = localDevice?.storeId === store?.id && devices.some((device) => device.$id === localDevice.deviceId);

  const closeDialog = () => {
    setRegistering(false);
    setLocalDevice(loadDevice());
  };

  return (
    <SettingsSection
      id="devices"
      title="Devices"
      description={`Staff sign in only on approved devices. Store code for new devices: ${store?.code ?? "…"}`}
      aside={
        !registeredHere && (
          <Button size="sm" variant="primary" onClick={() => setRegistering(true)}>
            Register this device
          </Button>
        )
      }
    >
      {devices.map((device) => (
        <DeviceRow key={device.$id} device={device} local={device.$id === localDevice?.deviceId} />
      ))}
      {registering && <RegisterDeviceDialog onClose={closeDialog} />}
    </SettingsSection>
  );
}
