import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-extrabold">This page doesn&apos;t exist</h1>
      <p className="text-[15px] text-sd-muted">It may have moved when the documentation was rewritten.</p>
      <Button href="/docs/quickstart" className="mt-2">Go to the documentation</Button>
    </div>
  );
}
