"use client"

import { Handle, Position } from "@xyflow/react"
import { GroupNode } from "@/components/group-node"

interface LabeledGroupNodeProps {
  data: {
    label: string
  }
}

export default function LabeledGroupNode({ data }: LabeledGroupNodeProps) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <GroupNode label={data.label} />
      <Handle type="target" position={Position.Top} id="top" className="w-3 h-3" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="w-3 h-3" />
      <Handle type="target" position={Position.Left} id="left" className="w-3 h-3" />
      <Handle type="source" position={Position.Right} id="right" className="w-3 h-3" />
    </div>
  )
}
