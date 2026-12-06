import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { CheckCircle2 } from 'lucide-react';
import { catColor } from '../lib/categories';
import type { Concept } from '../types';

export interface FlowNodeData {
  concept: Concept;
  visited: boolean;
  dimmed: boolean;
  [key: string]: unknown;
}

function FlowNodeComponent({ data, selected }: NodeProps<FlowNodeData>) {
  const { concept, visited, dimmed } = data;
  const color = catColor(concept.category);

  return (
    <div
      className="relative flex w-[160px] cursor-pointer items-center gap-2 rounded-lg border bg-raised px-2 py-2 transition-shadow hover:shadow-md"
      style={{
        borderColor: selected ? color : 'var(--line)',
        boxShadow: selected
          ? `0 0 0 2px color-mix(in srgb, ${color} 35%, transparent)`
          : undefined,
        opacity: dimmed ? 0.25 : 1,
      }}
    >
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm"
        style={{ background: `color-mix(in srgb, ${color} 15%, transparent)` }}
      >
        {concept.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-medium leading-tight text-fg">{concept.label}</div>
        <div
          className="mt-0.5 text-[9px] font-medium uppercase tracking-wider"
          style={{ color }}
        >
          {concept.category}
        </div>
      </div>
      {visited && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-transparent" />
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-transparent" />
    </div>
  );
}

export const FlowNode = memo(FlowNodeComponent);
