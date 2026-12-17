import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export type LocalUser = { id: string; email: string; fullName: string; role: string };

const AUTH_CHANGE_EVENT = "naviora:local-auth-change";

export function notifyAuthChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function useUser() {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let revision = 0;
    const refresh = () => {
      const currentRevision = ++revision;
      setLoading(true);
      void apiRequest<LocalUser>("/api/auth/me")
        .then((currentUser) => {
          if (mounted && currentRevision === revision) setUser(currentUser);
        })
        .catch(() => {
          if (mounted && currentRevision === revision) setUser(null);
        })
        .finally(() => {
          if (mounted && currentRevision === revision) setLoading(false);
        });
    };

    refresh();
    window.addEventListener(AUTH_CHANGE_EVENT, refresh);
    return () => {
      mounted = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, refresh);
    };
  }, []);

  return { user, loading };
}
