import { reporter } from "./reporter";

export default function captureError(error, options) {
  return reporter.captureError(error, options);
}
