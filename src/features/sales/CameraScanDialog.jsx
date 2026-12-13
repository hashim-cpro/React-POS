import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Dialog from "../../components/Dialog";

const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"];

export default function CameraScanDialog({ onScan, onClose }) {
  const videoRef = useRef(null);
  const [error, setError] = useState("");
  const onScanRef = useRef(onScan);

  useLayoutEffect(() => {
    onScanRef.current = onScan;
  });

  useEffect(() => {
    let stream;
    let frame;
    let stopped = false;
    const detector = new window.BarcodeDetector({ formats: FORMATS });
    const look = async () => {
      if (stopped) return;
      const [found] = await detector.detect(videoRef.current).catch(() => []);
      if (found) onScanRef.current(found.rawValue);
      else frame = requestAnimationFrame(look);
    };
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((media) => {
        stream = media;
        videoRef.current.srcObject = media;
        return videoRef.current.play();
      })
      .then(look)
      .catch(() => setError("Couldn't open the camera. Allow camera access, or type the barcode."));
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <Dialog title="Scan with camera" description="Point the camera at a barcode" onClose={onClose}>
      {error ? <p className="font-sans text-body-sm text-danger-text">{error}</p> : <video ref={videoRef} muted playsInline className="aspect-[4/3] w-full rounded-md bg-inverse object-cover" />}
    </Dialog>
  );
}
