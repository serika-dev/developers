"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, LogOut, Menu, X } from "lucide-react";
import { SITE } from "@/lib/api";
import { cn } from "@/lib/format";
import { DOCS, MAIN, type NavItem } from "@/lib/nav";
import { useAuth } from "./Auth";
import { Button, IconButton } from "./ui";

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-sd" aria-label="Serika.dev for developers, home">
      <span
        aria-hidden
        className="grid h-8 w-8 flex-none place-items-center rounded-[7px] font-display text-xl font-black italic leading-none"
        style={{ background: "radial-gradient(90% 70% at 20% 0%, #7C3AED 0%, rgba(124,58,237,0) 70%), linear-gradient(170deg, #5B21B6 0%, #3B0F8C 55%, #22074A 100%)" }}
      >
        S
      </span>
      <span className="text-xl font-extrabold leading-none tracking-[-0.02em]">Serika<span className="text-sd-violet">.dev</span></span>
      <span className="rounded-sd bg-sd-violet/15 px-1.5 py-1 text-[11px] font-bold leading-none text-sd-violet-soft">API</span>
    </Link>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn("flex items-center gap-3 rounded-sd px-2.5 text-sm transition-colors", Icon ? "h-10" : "h-8", active ? "bg-sd-violet/15 font-semibold text-sd-violet-soft" : "text-sd-fg-2 hover:bg-sd-surface-2 hover:text-sd-fg")}
    >
      {Icon && <Icon className="h-[18px] w-[18px] flex-none" aria-hidden />}
      {item.label}
    </Link>
  );
}

function Account() {
  const { user, ready, signOut } = useAuth();
  if (!ready) return <div className="h-10" />;
  if (!user) return <Button href="/login" className="w-full" icon={<LogIn className="h-4 w-4" />}>Sign in</Button>;
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 flex-none place-items-center overflow-hidden rounded-full bg-sd-night text-sm font-bold text-sd-violet-soft" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element -- avatars live on many hosts */}
        {user.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user.username?.[0]?.toUpperCase()}
      </span>
      <a href={`${SITE}/account`} className="min-w-0 flex-1 truncate rounded-sd text-sm font-semibold hover:text-sd-violet-soft">{user.username}</a>
      <IconButton label="Sign out" onClick={signOut}><LogOut aria-hidden /></IconButton>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // Remember where the menu was opened: following a link closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenAt(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  if (path === "/login") return <>{children}</>;

  return (
    <div className="lg:pl-[248px]">
      <a href="#main" className="sr-only z-50 rounded-sd bg-sd-violet-strong px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-sd-line-soft bg-sd-bg/95 px-4 lg:hidden">
        <Wordmark />
        <IconButton label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="sidebar" onClick={() => setOpenAt(open ? null : path)} className="h-11 w-11 [&_svg]:h-5 [&_svg]:w-5">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </IconButton>
      </header>

      <aside id="sidebar" className={cn("fixed inset-x-0 bottom-0 top-14 z-30 flex-col border-sd-line-soft bg-sd-bg lg:inset-y-0 lg:left-0 lg:right-auto lg:flex lg:w-[248px] lg:border-r", open ? "flex" : "hidden")}>
        <div className="hidden h-[72px] flex-none items-center px-5 lg:flex"><Wordmark /></div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-6 pt-3 lg:pt-0">
          <div className="flex flex-col gap-0.5">
            {MAIN.map((item) => <NavLink key={item.href} item={item} active={path === item.href} />)}
          </div>
          {DOCS.map((group) => (
            <div key={group.title} className="mt-6">
              <p className="mb-1.5 px-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-sd-dim">{group.title}</p>
              <div className="flex flex-col">{group.items.map((item) => <NavLink key={item.href} item={item} active={path === item.href} />)}</div>
            </div>
          ))}
        </nav>
        <div className="flex-none border-t border-sd-line-soft p-3.5"><Account /></div>
      </aside>

      <main id="main" className="mx-auto min-h-[calc(100dvh-56px)] w-full max-w-[1040px] px-4 py-8 sm:px-8 lg:min-h-dvh lg:py-10">{children}</main>
    </div>
  );
}
