"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Table } from "@/components/Docs";
import { PlanMeter } from "@/components/PlanMeter";
import { Button, Card, Notice, PageHeader, Pill, Select, Skeleton } from "@/components/ui";
import { SITE, request, type Billing, type Usage } from "@/lib/api";
import { cn, compact, day, euros } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

const RANGES = [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["", "All time"]] as const;
const usagePath = (days: string) => `/openai/v1/usage${days ? `?startDate=${new Date(Date.now() - Number(days) * 864e5).toISOString()}&endDate=${new Date().toISOString()}` : ""}`;
const nameOf = (endpoint: string) => endpoint.startsWith("tool:") ? `${endpoint.slice(5)} (tool)` : endpoint.replace(/^\/v1/, "");

export function BillingPage() {
  const billing = useLoad(() => request<Billing>("GET", "/openai/v1/billing"));
  const usage = useLoad(() => request<Usage>("GET", usagePath("30")));
  const [range, setRange] = useState("30");
  const [busy, setBusy] = useState(false);
  const b = billing.data;

  const choose = async (source: "plan" | "metered") => {
    if (busy || !b || b.source === source) return;
    setBusy(true);
    try {
      billing.setData(await request<Billing>("PUT", "/openai/v1/billing", { source }));
      toast.success(source === "plan" ? "Your keys use your plan now" : "Your keys are on pay-as-you-go now");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const setUp = async () => {
    setBusy(true);
    try {
      const { url } = await request<{ url: string }>("POST", "/openai/v1/billing/setup", {});
      window.location.assign(url);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };
  const showRange = async (days: string) => {
    setRange(days);
    try {
      usage.setData(await request<Usage>("GET", usagePath(days)));
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const option = (id: "plan" | "metered", title: string, text: string, disabled = false) => (
    <label className={cn("flex gap-3 rounded-sd border p-4 transition-colors", b?.source === id ? "border-sd-violet bg-sd-violet/10" : "border-sd-line", disabled ? "opacity-60" : "cursor-pointer hover:border-sd-violet/60")}>
      <input type="radio" name="source" className="mt-0.5" checked={b?.source === id} disabled={disabled || busy} onChange={() => choose(id)} />
      <span className="text-sm leading-relaxed"><span className="font-semibold">{title}</span><span className="block text-sd-muted">{text}</span></span>
    </label>
  );

  return (
    <>
      <PageHeader title="Usage and billing">What your API requests used, and what pays for them.</PageHeader>
      <div className="flex flex-col gap-4">
        {billing.error && !b && <Notice tone="danger" title="Billing didn't load" action={<Button size="sm" variant="secondary" onClick={billing.reload}>Try again</Button>}>{billing.error}</Notice>}
        {!b && !billing.error && <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>}
        {b && (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Card className="p-5">
              <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Your plan</h2><Pill>{b.plan.tier.name}</Pill></div>
              <PlanMeter plan={b.plan} />
              <div className="mt-5 flex flex-wrap gap-2 border-t border-sd-line-soft pt-4">
                <Button size="sm" variant="secondary" href={`${SITE}/premium`}>{b.plan.isPremium ? "Change plan" : "See Serika+ plans"}</Button>
                {b.plan.credits && <Button size="sm" variant="ghost" href={b.plan.credits.buyUrl}>Buy usage credits</Button>}
                {b.plan.resetOffer && <Button size="sm" variant="ghost" href={b.plan.resetOffer.url}>Reset now for {b.plan.resetOffer.price}</Button>}
              </div>
            </Card>
            <Card className="p-5">
              <h2 className="mb-4 text-lg font-bold">What pays for API requests</h2>
              {b.source === "admin" ? <p className="text-sm text-sd-muted">Staff accounts aren&apos;t billed for API requests.</p> : (
                <fieldset className="flex flex-col gap-3">
                  <legend className="sr-only">What pays for API requests</legend>
                  {option("plan", "Your plan", "Shares the allowance with your chats on serika.dev. When it runs out your usage credits take over; without any, requests stop.")}
                  {option("metered", "Pay-as-you-go", `${euros(b.metered.pricing.tokens * 1e6)} per million tokens, charged to your card. Your plan's allowance stays for chatting.`, !b.metered.active)}
                </fieldset>
              )}
              {!b.metered.active && b.source !== "admin" && <Button className="mt-4" variant="secondary" loading={busy} onClick={setUp}>Set up pay-as-you-go</Button>}
              {b.metered.active && b.metered.periodEnd && <p className="mt-4 text-[13px] text-sd-dim">Current billing period ends {day(b.metered.periodEnd)}.</p>}
            </Card>
          </div>
        )}

        <section aria-labelledby="requests" className="mt-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="requests" className="text-xl font-bold">Requests</h2>
            <Select aria-label="Period" className="!w-40 flex-none" value={range} onChange={(e) => showRange(e.target.value)}>{RANGES.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</Select>
          </div>
          {usage.error && !usage.data && <Notice tone="danger" title="Usage didn't load" action={<Button size="sm" variant="secondary" onClick={usage.reload}>Try again</Button>}>{usage.error}</Notice>}
          {!usage.data && !usage.error && <Skeleton className="h-40" />}
          {usage.data && (usage.data.byEndpoint.length === 0 ? <p className="rounded-sd border border-sd-line-soft px-4 py-10 text-center text-sm text-sd-muted">No requests in this period.</p> : (
            <Table
              caption="Requests by endpoint"
              head={["Endpoint", "Requests", "Tokens", "Images", "Pay-as-you-go"]}
              rows={[
                ...usage.data.byEndpoint.map((r) => [<code key="e" className="font-mono text-[13px] text-sd-fg">{nameOf(r._id)}</code>, compact(r.totalRequests), compact(r.totalTokens), compact(r.totalImages), euros(r.totalCost)]),
                [<strong key="t" className="text-sd-fg">Total</strong>, compact(usage.data.summary.totalRequests), compact(usage.data.summary.totalTokens), compact(usage.data.summary.totalImages), euros(usage.data.summary.totalCost)],
              ].map((row) => row.map((cell, i) => (i ? <span key={i} className="tabular-nums">{cell}</span> : cell)))}
            />
          ))}
          <p className="mt-3 text-[13px] text-sd-dim">Tokens here count your messages and the replies. Requests paid by your plan cost nothing extra.</p>
        </section>
      </div>
    </>
  );
}
