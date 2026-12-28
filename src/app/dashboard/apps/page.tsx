import type { Metadata } from "next";
import { Apps } from "./Apps";

export const metadata: Metadata = { title: "OAuth apps" };

export default function Page() {
  return <Apps />;
}
