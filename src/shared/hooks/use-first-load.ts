import { useCallback, useEffect, useState } from "react";
import { wait } from "@/shared/utils/time";

const loaded = new Set<string>();

export function useFirstLoad(key: string, delay = 700) {
  const [loading, setLoading] = useState(() => !loaded.has(key));

  useEffect(() => {
    if (loaded.has(key)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      loaded.add(key);
      setLoading(false);
    }, delay);
    return () => clearTimeout(timer);
  }, [key, delay]);

  const reload = useCallback(async () => {
    setLoading(true);
    await wait(delay);
    loaded.add(key);
    setLoading(false);
  }, [key, delay]);

  return { loading, reload };
}
