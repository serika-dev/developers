import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { DOCS } from "@/content/docs";
import { DOCS as NAV } from "@/lib/nav";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DOCS).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = DOCS[slug];
  return doc ? { title: doc.title, description: doc.description, alternates: { canonical: `/docs/${slug}` } } : {};
}

const ORDER = NAV.flatMap((g) => g.items);

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const doc = DOCS[slug];
  if (!doc) notFound();
  const at = ORDER.findIndex((i) => i.href === `/docs/${slug}`);
  const [previous, next] = [ORDER[at - 1], ORDER[at + 1]];
  return (
    <article className="mx-auto max-w-[760px]">
      <PageHeader title={doc.title}>{doc.description}</PageHeader>
      <div className="prose-sd">{doc.body}</div>
      <nav aria-label="Next and previous page" className="mt-14 flex justify-between gap-3 border-t border-sd-line-soft pt-5 text-sm font-semibold">
        {previous ? <Link href={previous.href} className="flex items-center gap-2 rounded-sd text-sd-muted hover:text-sd-fg"><ArrowLeft className="h-4 w-4" aria-hidden />{previous.label}</Link> : <span />}
        {next && <Link href={next.href} className="flex items-center gap-2 rounded-sd text-sd-muted hover:text-sd-fg">{next.label}<ArrowRight className="h-4 w-4" aria-hidden /></Link>}
      </nav>
    </article>
  );
}
