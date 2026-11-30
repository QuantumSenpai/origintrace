import type { Metadata } from "next";
import { Suspense } from "react";
import EvidenceStage from "@/components/stage/EvidenceStage";
import "./workspace.css";

export const metadata: Metadata = { title: "Workspace | OriginTrace" };

export default async function Workspace({ searchParams }: {
  searchParams: Promise<{ tool?: string | string[] }>;
}) {
  const { tool } = await searchParams;

  return (
    <main id="main" tabIndex={-1} className="site-shell workspace">
      <Suspense>
        <EvidenceStage initialTool={typeof tool === "string" ? tool : undefined} />
      </Suspense>
    </main>
  );
}
