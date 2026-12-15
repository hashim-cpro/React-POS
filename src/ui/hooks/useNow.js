import { useEffect, useState } from "react";

const MINUTE = 60000;

export default function useNow(interval = MINUTE) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}
