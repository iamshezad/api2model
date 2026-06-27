"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { SchemaTable } from "@/lib/blueprintSchema";

export interface TableNodeData {
  table: SchemaTable;
  selectedId: string | null;
  highlighted: boolean;
}

function columnStyle(isPrimaryKey: boolean, isForeignKey: boolean) {
  if (isPrimaryKey) {
    return { color: "var(--studio-pk)", fontWeight: 600 } as const;
  }
  if (isForeignKey) {
    return { color: "var(--studio-fk)", fontWeight: 600 } as const;
  }
  return undefined;
}

function TableNodeComponent({ data, selected }: NodeProps) {
  const { table, highlighted } = data as unknown as TableNodeData;
  const isActive = selected || highlighted;

  return (
    <div
      className={`studio-table-node ${isActive ? "studio-table-node--active" : ""}`}
    >
      <Handle
        id="table-target"
        type="target"
        position={Position.Left}
        className="studio-handle"
      />

      <div className="studio-table-header">
        <span className="studio-table-name">{table.name}</span>
        <span className="studio-table-badge">Table</span>
      </div>

      <div className="studio-table-body">
        {table.columns.map((col) => {
          const accent = columnStyle(col.isPrimaryKey, col.isForeignKey);

          return (
            <div key={col.name} className="studio-table-row">
              <span
                className="studio-col-name"
                style={accent}
              >
                {col.name}
              </span>
              <span
                className="studio-col-type"
                style={accent}
              >
                {col.type}
              </span>
            </div>
          );
        })}
      </div>

      <Handle
        id="table-source"
        type="source"
        position={Position.Right}
        className="studio-handle"
      />
    </div>
  );
}

export const TableNode = memo(TableNodeComponent);
