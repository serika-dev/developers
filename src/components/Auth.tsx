"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LogIn } from "lucide-react";
import { ApiError, request, session, type User } from "@/lib/api";
import { Button, Skeleton } from "./ui";

interface AuthState { user: User | null; ready: boolean; signIn: (token: string, remember?: boolean) => Promise<void>; signOut: () => void }
const Context = createContext<AuthState>({ user: null, ready: false, signIn: async () => {}, signOut: () => {} });
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const me = session.get() ? await request<User>("GET", "/auth/user") : null;
        if (live) setUser(me);
      } catch (err) {
        // An expired session is over; anything else (offline, a 500) isn't.
        if (err instanceof ApiError && err.status === 401) session.clear();
      } finally {
        if (live) setReady(true);
      }
    })();
    return () => { live = false; };
  }, []);

  const signIn = useCallback(async (token: string, remember = true) => {
    session.set(token, remember);
    setUser(await request<User>("GET", "/auth/user"));
    setReady(true);
  }, []);
  const signOut = useCallback(() => {
    session.clear();
    sessionStorage.removeItem("playground_key");
    setUser(null);
  }, []);

  return <Context.Provider value={{ user, ready, signIn, signOut }}>{children}</Context.Provider>;
}

export function SignedIn({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  if (!ready) return <div className="flex flex-col gap-4" aria-busy><Skeleton className="h-9 w-56" /><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></div>;
  if (user) return <>{children}</>;
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-extrabold">Sign in to continue</h1>
      <p className="text-[15px] leading-relaxed text-sd-muted">Use your Serika account. The documentation is open to everyone.</p>
      <Button href={`/login?redirect=${encodeURIComponent(path)}`} icon={<LogIn className="h-4 w-4" />} className="mt-2">Sign in</Button>
    </div>
  );
}
