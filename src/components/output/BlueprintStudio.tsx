"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { ZoomIn, ZoomOut, Maximize2, FileImage, ImageDown } from "lucide-react";
import { toPng, toSvg } from "html-to-image";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  ReactFlowProvider,
  useReactFlow,
  getNodesBounds,
  getViewportForBounds,
  type Node,
  type Edge,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useParsedJson, EmptyView } from "@/lib/useParsedJson";
import { parseJsonToSchema, layoutSchemaGraph } from "@/lib/blueprintSchema";
import { TableNode } from "@/components/output/nodes/TableNode";
import { useAppStore } from "@/store/useAppStore";

const nodeTypes: NodeTypes = { tableNode: TableNode };

function StudioToolbar({
  canvasRef,
  canExport,
}: {
  canvasRef: React.RefObject<HTMLDivElement | null>;
  canExport: boolean;
}) {
  const { getNodes, zoomIn, zoomOut, fitView } = useReactFlow();
  const [exporting, setExporting] = useState<"png" | "svg" | null>(null);
  const user = useAppStore((s) => s.user);
  const openAuthModal = useAppStore((s) => s.openAuthModal);

  const exportBlueprint = useCallback(
    async (format: "png" | "svg") => {
      if (!user) {
        openAuthModal();
        return;
      }

      const flowNodes = getNodes();
      if (flowNodes.length === 0 || !canvasRef.current) return;

      const viewportEl = canvasRef.current.querySelector(
        ".react-flow__viewport"
      ) as HTMLElement | null;
      if (!viewportEl) return;

      setExporting(format);
      try {
        const bounds = getNodesBounds(flowNodes);
        const padding = 48;
        const width = Math.ceil(bounds.width + padding * 2);
        const height = Math.ceil(bounds.height + padding * 2);
        const viewport = getViewportForBounds(bounds, width, height, 0.5, 2, 0.12);
        const bg =
          getComputedStyle(canvasRef.current).getPropertyValue("--studio-canvas").trim() ||
          "#09090b";

        const exportOptions = {
          backgroundColor: bg,
          width,
          height,
          cacheBust: true,
          style: {
            width: `${width}px`,
            height: `${height}px`,
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          },
        };

        const date = new Date().toISOString().slice(0, 10);
        const link = document.createElement("a");

        if (format === "png") {
          const dataUrl = await toPng(viewportEl, { ...exportOptions, pixelRatio: 2 });
          link.download = `api2model-blueprint-${date}.png`;
          link.href = dataUrl;
        } else {
          const dataUrl = await toSvg(viewportEl, exportOptions);
          link.download = `api2model-blueprint-${date}.svg`;
          link.href = dataUrl;
        }

        link.click();
      } catch {
        // Export can fail if the canvas is not fully painted yet.
      } finally {
        setExporting(null);
      }
    },
    [canvasRef, getNodes, user, openAuthModal]
  );

  return (
    <>
      <div className="studio-toolbar">
        <button type="button" onClick={() => zoomIn()} aria-label="Zoom in">
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => zoomOut()} aria-label="Zoom out">
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => fitView({ padding: 0.2, maxZoom: 1.1 })}
          aria-label="Fit view"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="studio-export-bar">
        <button
          type="button"
          onClick={() => exportBlueprint("svg")}
          disabled={!canExport || exporting !== null}
          className="studio-export-btn transition-all duration-200"
        >
          <FileImage className="h-3 w-3" />
          Export SVG
        </button>
        <span className="studio-export-divider" />
        <button
          type="button"
          onClick={() => exportBlueprint("png")}
          disabled={!canExport || exporting !== null}
          className="studio-export-btn transition-all duration-200"
        >
          <ImageDown className="h-3 w-3" />
          {exporting === "png" ? "Exporting…" : "Export PNG"}
        </button>
      </div>
    </>
  );
}

function BlueprintStudioCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const { data, error } = useParsedJson();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const schema = useMemo(() => {
    if (!data) return null;
    return parseJsonToSchema(data);
  }, [data]);

  const { nodes, edges } = useMemo(() => {
    if (!schema) return { nodes: [] as Node[], edges: [] as Edge[] };
    const layout = layoutSchemaGraph(schema, selectedId);
    return { nodes: layout.nodes as Node[], edges: layout.edges as Edge[] };
  }, [schema, selectedId]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedId((prev) => (prev === node.id ? null : node.id));
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedId(null);
  }, []);

  if (error) {
    return <EmptyView message={error} />;
  }

  if (!data) {
    return <EmptyView message="Parse JSON to view blueprint" />;
  }

  if (!schema || schema.tables.length === 0) {
    return <EmptyView message="No schema tables inferred from payload" />;
  }

  return (
    <div ref={canvasRef} className="studio-canvas h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.1 }}
        minZoom={0.25}
        maxZoom={1.75}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
        panOnScroll
        zoomOnScroll
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--studio-grid)"
        />
      </ReactFlow>

      <StudioToolbar canvasRef={canvasRef} canExport={nodes.length > 0} />

      <div className="studio-footer">
        <div className="studio-legend">
          <div className="studio-legend-item">
            <span className="studio-legend-dot studio-legend-dot--pk" />
            <span className="studio-legend-label--pk">Primary key</span>
          </div>
          <div className="studio-legend-item">
            <span className="studio-legend-dot studio-legend-dot--fk" />
            <span className="studio-legend-label--fk">Foreign key</span>
          </div>
        </div>

        <div className="studio-hint">
          <span>
            {schema.tables.length} table{schema.tables.length === 1 ? "" : "s"}
          </span>
          <span>
            {schema.relations.length} relation{schema.relations.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BlueprintStudio() {
  return (
    <ReactFlowProvider>
      <BlueprintStudioCanvas />
    </ReactFlowProvider>
  );
}
