"use client";

import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";
import { useAuth } from "@/components/Auth";
import { PlanMeter } from "@/components/PlanMeter";
import { Button, Card, Notice, PageHeader, Pill, Skeleton } from "@/components/ui";
import { SITE, request, type ApiKey, type Billing } from "@/lib/api";
import { day } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

export function DiscordNotice() {
  return (
    <Notice title="Link Discord to use your keys" action={<Button href={`${SITE}/account`} variant="secondary" size="sm">Link Discord</Button>}>
      API keys only work for accounts with Discord linked. You can do that in your Serika account.
    </Notice>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const billing = useLoad(() => request<Billing>("GET", "/openai/v1/billing"));
  const keys = useLoad(() => request<ApiKey[]>("GET", "/openai/v1/keys"));
  const active = keys.data?.filter((k) => k.active) || [];
  const error = billing.error || keys.error;

  return (
    <>
      <PageHeader title={`Hello, ${user?.username}`} action={<Button href="/dashboard/api-keys" icon={<KeyRound className="h-4 w-4" />}>{keys.data?.length === 0 ? "Create your first key" : "Manage keys"}</Button>} />
      <div className="flex flex-col gap-4">
        {error && <Notice tone="danger" title="Some of this page didn't load" action={<Button size="sm" variant="secondary" onClick={() => { billing.reload(); keys.reload(); }}>Try again</Button>}>{error}</Notice>}
        {billing.data && !billing.data.discordLinked && <DiscordNotice />}
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Card className="p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Allowance</h2>
              {billing.data && <Pill>{billing.data.plan.tier.name}</Pill>}
            </div>
            {billing.data ? <PlanMeter plan={billing.data.plan} /> : !billing.error && <Skeleton className="h-32" />}
            {billing.data?.source === "metered" && <p className="mt-4 border-t border-sd-line-soft pt-4 text-sm text-sd-muted">Your keys are on pay-as-you-go, so API requests don&apos;t use this.</p>}
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 text-lg font-bold">Keys</h2>
            {!keys.data ? !keys.error && <Skeleton className="h-32" /> : active.length === 0 ? (
              <p className="text-sm leading-relaxed text-sd-muted">No active keys. Make one to call the API from your own program. To connect Claude you don&apos;t need a key.</p>
            ) : (
              <ul className="divide-y divide-sd-line-soft">
                {active.slice(0, 5).map((k) => (
                  <li key={k._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="truncate font-semibold">{k.name}</span>
                    <span className="flex-none text-[13px] text-sd-dim">{k.lastUsed ? `Used ${day(k.lastUsed)}` : "Not used yet"}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <nav aria-label="Next steps" className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {[["/docs/quickstart", "Send your first request"], ["/docs/mcp", "Connect Claude"], ["/dashboard/playground", "Try it in the playground"], ["/docs/mcp-tools", "See every tool"]].map(([href, label]) => (
            <Link key={href} href={href} className="flex items-center justify-between border-b border-sd-line-soft py-3.5 text-sm font-semibold hover:text-sd-violet-soft">{label}<ArrowRight className="h-4 w-4 text-sd-dim" aria-hidden /></Link>
          ))}
        </nav>
      </div>
    </>
  );
}
