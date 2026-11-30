"use client";

import { useSearchParams } from "next/navigation";
import { Code2, Image, RectangleHorizontal } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CodeWorkspace from "@/components/stage/CodeWorkspace";
import ImageWorkspace from "@/components/stage/ImageWorkspace";

const tools = [
  { id: "image", label: "Image", icon: Image, aspect: 16 / 10 },
  { id: "thumbnail", label: "Thumbnail", icon: RectangleHorizontal, aspect: 16 / 9 },
  { id: "code", label: "Code", icon: Code2 },
] as const;

export default function EvidenceStage({ initialTool }: { initialTool?: string }) {
  const params = useSearchParams();
  const requested = params ? params.get("tool") : initialTool;
  const selected = tools.find((tool) => tool.id === requested)?.id ?? "image";

  function selectTool(tool: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("tool", tool);
    window.history.pushState(null, "", url);
  }

  return (
    <Tabs value={selected} onValueChange={selectTool} activationMode="manual">
      <div className="workspace-heading">
        <h1><span>Comparison workspace</span></h1>
        <TabsList aria-label="Comparison tools" className="workspace-tabs" data-selected={selected}>
          {tools.map(({ id, icon: Icon, label }) => (
            <TabsTrigger key={id} value={id}>
              <Icon size={16} aria-hidden="true" />
              {label}
            </TabsTrigger>
          ))}
          <span className="workspace-tab-indicator" aria-hidden="true" />
        </TabsList>
      </div>
      {tools.map((tool) => (
        <TabsContent key={tool.id} value={tool.id} forceMount className="workspace-panel" hidden={tool.id !== selected}>
          {tool.id === "code" ? <CodeWorkspace /> : <ImageWorkspace mode={tool.id} frameAspect={tool.aspect} />}
        </TabsContent>
      ))}
    </Tabs>
  );
}
