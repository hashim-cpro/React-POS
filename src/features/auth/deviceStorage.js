const DEVICE_KEY = "orderup-device";

export const loadDevice = () => {
  try {
    return JSON.parse(localStorage.getItem(DEVICE_KEY));
  } catch {
    return null;
  }
};

export const saveDevice = (device) => localStorage.setItem(DEVICE_KEY, JSON.stringify(device));

export const forgetDevice = () => localStorage.removeItem(DEVICE_KEY);
