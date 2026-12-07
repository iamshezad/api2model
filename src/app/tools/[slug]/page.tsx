import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolHost } from "@/components/toolkit/ToolHost";
import { getAllToolIds, getTool } from "@/tools/registry";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllToolIds().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) {
    return { title: "Tool not found — api2model" };
  }
  return {
    title: `${tool.name} — api2model`,
    description: tool.description,
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { slug } = await params;
  if (!getTool(slug)) notFound();

  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-app font-sans text-sm text-app-muted">
          Loading tool…
        </div>
      }
    >
      <ToolHost slug={slug} />
    </Suspense>
  );
}
