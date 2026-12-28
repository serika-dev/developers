import type { Billing, UsageWindow } from "@/lib/api";
import { cn, compact, resetTime } from "@/lib/format";

function Meter({ label, window: w }: { label: string; window: UsageWindow }) {
  const percent = Math.min(100, Math.max(0, w.percent));
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums text-sd-muted">{compact(w.used)} of {compact(w.limit)}</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className={cn("h-full rounded-full", percent >= 90 ? "bg-sd-danger" : percent >= 70 ? "bg-sd-warning" : "bg-sd-violet")} style={{ width: `${percent > 0 ? Math.max(percent, 1) : 0}%` }} />
      </div>
      <p className="mt-1.5 text-[13px] text-sd-dim">{w.resetsAt ? `Resets ${resetTime(w.resetsAt)}` : "Starts with your next request"}</p>
    </div>
  );
}

/** The plan's two limits, as on serika.dev. */
export function PlanMeter({ plan }: { plan: Billing["plan"] }) {
  const api = plan.weekly?.byKind?.api || 0;
  return (
    <div className="flex flex-col gap-5">
      {plan.session && <Meter label="This 5-hour window" window={plan.session} />}
      {plan.weekly && <Meter label="This week" window={plan.weekly} />}
      {plan.credits && plan.credits.balance > 0 && <p className="text-sm"><span className="font-semibold">{compact(plan.credits.balance)} usage credits</span> <span className="text-sd-muted">for when these run out.</span></p>}
      {plan.weekly && <p className="text-[13px] text-sd-muted">{api ? `${compact(api)} of this week's usage came from the API and connected apps.` : "Nothing used through the API or connected apps this week."}</p>}
    </div>
  );
}
