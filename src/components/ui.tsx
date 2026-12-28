"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn, copyText } from "@/lib/format";

// The serika.dev controls (components/sd there), cut down to what this site uses.

const VARIANTS = {
  primary: "bg-sd-violet-strong text-sd-fg hover:bg-[#6D28D9] active:bg-sd-violet-deep",
  secondary: "border border-sd-line bg-sd-surface-2 text-sd-fg hover:border-[#3F3F46] hover:bg-[#1F1F23]",
  ghost: "text-sd-violet-soft hover:bg-sd-violet/10 hover:text-[#C4B5FD]",
  danger: "border border-sd-danger/30 bg-sd-danger/10 text-sd-danger hover:bg-sd-danger/20",
};
const SIZES = { sm: "h-8 gap-1.5 px-3 text-[13px]", md: "h-10 gap-2 px-4 text-sm", lg: "h-11 gap-2 px-5 text-[15px]" };

interface ButtonLook { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES; icon?: React.ReactNode; loading?: boolean; className?: string; children?: React.ReactNode }
type ButtonProps = ButtonLook & (({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>));

export function Button({ variant = "primary", size = "md", icon, loading, className, children, ...rest }: ButtonProps) {
  const look = cn("inline-flex select-none items-center justify-center whitespace-nowrap rounded-sd font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50", VARIANTS[variant], SIZES[size], className);
  const body = <>{loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}{children}</>;
  if (rest.href !== undefined) {
    const { href, ...a } = rest;
    return /^https?:/.test(href) ? <a href={href} className={look} {...a}>{body}</a> : <Link href={href} className={look} {...a}>{body}</Link>;
  }
  const { disabled, type, ...b } = rest;
  return <button type={type ?? "button"} disabled={disabled || loading} aria-busy={loading || undefined} className={look} {...b}>{body}</button>;
}

export function IconButton({ label, className, children, ...rest }: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} title={label} className={cn("grid h-9 w-9 flex-none place-items-center rounded-sd text-sd-muted transition-colors hover:bg-sd-surface-2 hover:text-sd-fg [&_svg]:h-4 [&_svg]:w-4", className)} {...rest}>
      {children}
    </button>
  );
}

export function CopyButton({ value, label = "Copy", className }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <IconButton
      label={copied ? "Copied" : label}
      className={className}
      onClick={async () => {
        if (await copyText(value)) setCopied(true);
        else toast.error("Couldn't copy. Select the text and copy it yourself.");
      }}
    >
      {copied ? <Check className="text-sd-success" aria-hidden /> : <Copy aria-hidden />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </IconButton>
  );
}

export function CopyField({ value, label, secret }: { value: string; label: string; secret?: boolean }) {
  return (
    <div className={cn("flex items-start gap-1 rounded-sd border bg-sd-bg py-1 pl-3 pr-1", secret ? "border-sd-warning/50" : "border-sd-line-soft")}>
      <code className="min-w-0 flex-1 select-all break-all py-2 font-mono text-[13px] leading-relaxed">{value}</code>
      <CopyButton value={value} label={`Copy ${label}`} />
    </div>
  );
}

export const Card = ({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn("rounded-sd border border-sd-line-soft bg-sd-surface", className)} {...rest} />;
export const Skeleton = ({ className }: { className?: string }) => <div className={cn("animate-pulse rounded-sd bg-sd-surface-2", className)} aria-hidden />;
export const Eyebrow = ({ children }: { children: React.ReactNode }) => <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-sd-violet-soft">{children}</span>;
export const Pill = ({ tone = "violet", children }: { tone?: "violet" | "muted" | "success" | "warning"; children: React.ReactNode }) => (
  <span className={cn("inline-flex items-center rounded-sd px-1.5 py-0.5 text-[11px] font-semibold", { violet: "bg-sd-violet/15 text-sd-violet-soft", muted: "bg-sd-surface-2 text-sd-muted", success: "bg-sd-success/15 text-sd-success", warning: "bg-sd-warning/15 text-sd-warning" }[tone])}>{children}</span>
);

export function PageHeader({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold leading-tight md:text-[32px]">{title}</h1>
        {children && <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-sd-muted">{children}</p>}
      </div>
      {action}
    </header>
  );
}

export function Notice({ tone = "warning", title, children, action }: { tone?: "warning" | "danger" | "info"; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  const look = { warning: "border-sd-warning/40 bg-sd-warning/10", danger: "border-sd-danger/40 bg-sd-danger/10", info: "border-sd-violet/40 bg-sd-violet/10" }[tone];
  return (
    <div className={cn("flex flex-col gap-3 rounded-sd border p-4 sm:flex-row sm:items-center sm:justify-between", look)} role={tone === "danger" ? "alert" : undefined}>
      <div className="text-sm leading-relaxed">
        <p className="font-semibold">{title}</p>
        {children && <p className="text-sd-fg-2">{children}</p>}
      </div>
      {action}
    </div>
  );
}

const CONTROL = "w-full rounded-sd border border-sd-line bg-sd-surface px-3 text-base text-sd-fg placeholder:text-sd-dim transition-colors hover:border-[#3F3F46] focus-visible:border-sd-violet focus-visible:outline-none md:text-sm";
export const Input = ({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) => <input className={cn(CONTROL, "h-10", className)} {...rest} />;
export const Textarea = ({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={cn(CONTROL, "py-2.5 leading-relaxed", className)} {...rest} />;
export const Select = ({ className, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) => <select className={cn(CONTROL, "h-10", className)} {...rest} />;

/** A labelled control; the child gets the id and description. */
export function Field({ label, hint, children }: { label: string; hint?: React.ReactNode; children: React.ReactElement<{ id?: string; "aria-describedby"?: string }> }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {React.cloneElement(children, { id, "aria-describedby": hint ? `${id}-hint` : undefined })}
      {hint && <p id={`${id}-hint`} className="text-[13px] leading-snug text-sd-dim">{hint}</p>}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  const move = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + options.length) % options.length;
    onChange(options[next].id);
    (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto">
      {options.map((o, i) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          tabIndex={value === o.id ? 0 : -1}
          onClick={() => onChange(o.id)}
          onKeyDown={(e) => move(e, i)}
          className={cn("whitespace-nowrap rounded-sd px-3 py-1.5 text-[13px] font-semibold transition-colors", value === o.id ? "bg-sd-violet/15 text-sd-violet-soft" : "text-sd-muted hover:text-sd-fg")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * A modal on the native dialog element: focus trap, Escape and backdrop included.
 * `keep` leaves only the buttons inside to close it.
 */
export function Dialog({ open, onClose, title, keep, children }: { open: boolean; onClose: () => void; title: string; keep?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d?.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Browsers may ignore a refused cancel, so the key itself is stopped too.
      onCancel={(e) => { if (keep) e.preventDefault(); }}
      onKeyDown={(e) => { if (keep && e.key === "Escape") e.preventDefault(); }}
      {...(keep ? { closedby: "none" } : {})}
      // Only when the browser closed it: our own close() has already set `open`.
      onClose={() => { if (open) onClose(); }}
      onClick={(e) => { if (!keep && e.target === e.currentTarget) onClose(); }}
      className="m-auto w-[min(560px,calc(100vw-32px))] rounded-sd border border-sd-line bg-sd-surface p-0 text-sd-fg backdrop:bg-black/70"
    >
      {open && (
        <div className="p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-lg font-bold">{title}</h2>
            {!keep && <IconButton label="Close" onClick={onClose} className="-mr-2 -mt-1.5"><X aria-hidden /></IconButton>}
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
