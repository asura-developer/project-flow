import { BaseNode, BaseNodeContent } from "@/components/base-node";
import { NodeStatusIndicator } from "./NodeStatusIndicator";

interface LoadingNodeProps {
    data: {
        description: string;
        width?: number | string;
    };
    style?: React.CSSProperties;
}

export const LoadingNode = ({ data, style }: LoadingNodeProps) => {
  const nodeStyle: React.CSSProperties = {
    width: data?.width || 200, // Default width of 200px
    ...style,
  };

  return (
    <div style={nodeStyle}>
      <NodeStatusIndicator status="loading" variant="border">
        <BaseNode>
          <BaseNodeContent>{data?.description || "Loading..."}</BaseNodeContent>
        </BaseNode>
      </NodeStatusIndicator>
    </div>
  );
};