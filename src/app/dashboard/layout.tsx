import type { Metadata } from "next";
import { SignedIn } from "@/components/Auth";

export const metadata: Metadata = { robots: { index: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <SignedIn>{children}</SignedIn>;
}
