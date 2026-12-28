import Cookies from "js-cookie";

export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.serika.dev").replace(/\/+$/, "");
export const SITE = (process.env.NEXT_PUBLIC_FRONTEND_URL || "https://serika.dev").replace(/\/+$/, "");
export const V1 = `${API_BASE}/api/openai/v1`;
export const MCP_URL = `${API_BASE}/mcp`;

// Its own name: other Serika apps set a cookie called auth_token.
const COOKIE = "serika_developers";
export const session = {
  get: () => Cookies.get(COOKIE) || null,
  set: (token: string, remember = true) => Cookies.set(COOKIE, token, { sameSite: "lax", secure: location.protocol === "https:", ...(remember ? { expires: 7 } : {}) }),
  clear: () => Cookies.remove(COOKIE),
};

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

type Json = Record<string, unknown>;

/** The readable message in any of the shapes the backend answers errors with. */
function messageOf(data: unknown, status: number): { message: string; code?: string } {
  const d = (data && typeof data === "object" ? data : {}) as Json;
  const nested = d.error && typeof d.error === "object" ? (d.error as Json) : null;
  const list = Array.isArray(d.errors) ? (d.errors[0] as Json | undefined) : null;
  const text = nested?.message ?? d.msg ?? d.error_description ?? list?.msg ?? d.error;
  return {
    message: typeof text === "string" && text ? text : status === 429 ? "Too many requests. Wait a moment and try again." : `The request failed (${status}).`,
    code: (nested?.code ?? d.code) as string | undefined,
  };
}

async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError("Couldn't reach Serika. Check your connection and try again.", 0);
  }
}

/** A request as the signed-in person. */
export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = session.get();
  const res = await send(`${API_BASE}/api${path}`, {
    method,
    headers: { ...(token ? { "x-auth-token": token } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const { message, code } = messageOf(data, res.status);
    throw new ApiError(message, res.status, code);
  }
  return data as T;
}

/** A request with an API key, the way a developer's program makes it. */
export async function withKey(key: string, method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<Response> {
  const res = await send(`${V1}${path}`, {
    method,
    signal,
    headers: { Authorization: `Bearer ${key}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const { message, code } = messageOf(await res.json().catch(() => null), res.status);
    throw new ApiError(message, res.status, code);
  }
  return res;
}

// ---- types ----

export interface User { id: string; username: string; avatar?: string | null; discordId?: string | null }
export interface ApiKey {
  _id: string;
  name: string;
  createdAt: string;
  lastUsed?: string | null;
  permissions: string[];
  active: boolean;
  totalTokens: number;
  totalImages: number;
  hasBillingSetup: boolean;
  /** Only when created or regenerated. */
  key?: string;
}
export interface UsageWindow { limit: number; used: number; remaining: number; percent: number; resetsAt?: string | null; byKind?: Record<string, number> }
export interface Billing {
  source: "plan" | "metered" | "admin" | "system";
  preference: "plan" | "metered" | null;
  metered: { active: boolean; periodEnd: string | null; pricing: { tokens: number; images: number; currency: string } };
  discordLinked: boolean;
  plan: { tier: { key: string; name: string }; isPremium: boolean; session: UsageWindow | null; weekly: UsageWindow | null; resetOffer?: { url: string; price: string } | null; credits?: { balance: number; buyUrl: string } };
}
export interface UsageTotals { totalRequests: number; totalTokens: number; totalImages: number; totalCost: number }
export interface Usage { summary: UsageTotals & { planTokens: number }; byEndpoint: (UsageTotals & { _id: string })[] }
export interface Model { id: string; name?: string; description?: string; type?: string; owned_by?: string; provider?: string; tokenCost?: number }
