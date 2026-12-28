import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/Auth";
import { Shell } from "@/components/Shell";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap", style: "normal", weight: "variable" });

const description = "Build with Serika: chat with characters, make images, and let Claude work with your characters and stories. API reference, MCP server and keys.";

export const metadata: Metadata = {
  metadataBase: new URL("https://developers.serika.dev"),
  title: { default: "Serika for developers", template: "%s | Serika for developers" },
  description,
  openGraph: { title: "Serika for developers", description, type: "website", siteName: "Serika for developers" },
};
export const viewport: Viewport = { themeColor: "#0A0A0A", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>
        <AuthProvider>
          <Shell>{children}</Shell>
        </AuthProvider>
        <Toaster theme="dark" position="bottom-right" toastOptions={{ style: { background: "#18181B", border: "1px solid #27272A", borderRadius: 4 } }} />
      </body>
    </html>
  );
}
