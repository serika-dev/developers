import { AppWindow, Cable, Coins, Gauge, Home, KeyRound, SquareTerminal, type LucideIcon } from "lucide-react";

export interface NavItem { href: string; label: string; icon?: LucideIcon }

export const MAIN: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/dashboard/api-keys", label: "API keys", icon: KeyRound },
  { href: "/dashboard/apps", label: "OAuth apps", icon: AppWindow },
  { href: "/dashboard/billing", label: "Usage and billing", icon: Coins },
  { href: "/dashboard/playground", label: "Playground", icon: SquareTerminal },
  { href: "/docs/mcp", label: "Connect Claude", icon: Cable },
];

export const DOCS: { title: string; items: NavItem[] }[] = [
  {
    title: "Start here",
    items: [
      { href: "/docs/quickstart", label: "Quickstart" },
      { href: "/docs/authentication", label: "Keys and permissions" },
      { href: "/docs/usage", label: "What requests cost" },
      { href: "/docs/errors", label: "Errors and limits" },
    ],
  },
  {
    title: "API",
    items: [
      { href: "/docs/chat", label: "Chat" },
      { href: "/docs/images", label: "Images" },
      { href: "/docs/audio", label: "Speech and transcription" },
      { href: "/docs/videos", label: "Videos" },
      { href: "/docs/embeddings", label: "Embeddings" },
      { href: "/docs/characters", label: "Characters" },
      { href: "/docs/library", label: "Stories, chats and more" },
      { href: "/docs/tools", label: "Tools" },
      { href: "/docs/models", label: "Models" },
      { href: "/docs/account", label: "Account" },
    ],
  },
  {
    title: "Your users",
    items: [{ href: "/docs/oauth", label: "Sign in with Serika" }],
  },
  {
    title: "MCP",
    items: [
      { href: "/docs/mcp", label: "Connect an app" },
      { href: "/docs/mcp-tools", label: "Tool reference" },
    ],
  },
];
