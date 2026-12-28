import type { Metadata } from "next";
import { BillingPage } from "./BillingPage";

export const metadata: Metadata = { title: "Usage and billing" };

export default function Page() {
  return <BillingPage />;
}
