import type { Edge, EdgeProps, Position } from "@xyflow/react"
import { getBezierPath, getSmoothStepPath, getStraightPath } from "@xyflow/react"
import type { FC } from "react"
import { useMemo } from "react"

export type AnimatedSvgEdge = Edge<{
  /**
   * The amount of time it takes, in seconds, to move the shape one from end of
   * the edge path to the other.
   */
  duration: number
  /**
   * The direction in which the shape moves along the edge path.
   */
  direction?: "forward" | "reverse" | "alternate" | "alternate-reverse"
  /**
   * Which of React Flow's path algorithms to use.
   */
  path?: "bezier" | "smoothstep" | "step" | "straight"
  /**
   * The number of times to repeat the animation before stopping.
   */
  repeat?: number | "indefinite"
  /**
   * Shape to animate along the edge
   */
  shape: keyof typeof shapes
  /**
   * Whether to render the edge line as dashed
   */
  dashed?: boolean
  /**
   * Custom color for the edge line
   */
  color?: string
  /**
   * Edge line thickness
   */
  strokeWidth?: number
  /**
   * Whether the animation is currently active
   */
  isAnimating: boolean
  /**
   * Custom shape size multiplier
   */
  shapeSize?: number
  /**
   * Shape color override
   */
  shapeColor?: string
  /**
   * Animation speed variation (affects duration dynamically)
   */
  speed?: "slow" | "normal" | "fast" | "very-fast"
  /**
   * Edge visual style
   */
  style?: "solid" | "dashed" | "dotted" | "gradient"
  /**
   * Flow type for different visual treatments
   */
  flowType?: "data" | "control" | "error" | "auth" | "network" | "default"
}>

/**
 * Speed multipliers for different animation speeds
 */
const SPEED_MULTIPLIERS = {
  "very-fast": 0.5,
  "fast": 0.75,
  "normal": 1,
  "slow": 1.5,
} as const

/**
 * Flow type configurations for different edge styles
 */
const FLOW_TYPE_CONFIG = {
  data: {
    color: "#8b5cf6",
    strokeWidth: 3,
    defaultShape: "data" as const,
  },
  control: {
    color: "#06b6d4", 
    strokeWidth: 2,
    defaultShape: "signal" as const,
  },
  error: {
    color: "#ef4444",
    strokeWidth: 2,
    defaultShape: "error" as const,
  },
  auth: {
    color: "#f59e0b",
    strokeWidth: 2,
    defaultShape: "auth" as const,
  },
  network: {
    color: "#10b981",
    strokeWidth: 2,
    defaultShape: "pulse" as const,
  },
  default: {
    color: "#b1b1b7",
    strokeWidth: 2,
    defaultShape: "dot" as const,
  },
} as const

/**
 * The `AnimatedSvgEdge` component renders a React Flow edge with animated shapes.
 */
export function AnimatedSvgEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data = {
    duration: 2,
    direction: "forward",
    path: "bezier",
    repeat: "indefinite",
    shape: "dot",
    isAnimating: false,
    speed: "normal",
    style: "solid",
    flowType: "default",
  },
  style,
  markerEnd,
  markerStart,
}: EdgeProps<AnimatedSvgEdge>) {
  
  // Memoize path calculation for performance
  const path = useMemo(() => {
    const [edgePath] = getPath({
      type: data.path ?? "bezier",
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    })
    return edgePath
  }, [sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, data.path])

  // Memoize animation props
  const animateMotionProps = useMemo(() => {
    if (!data.isAnimating) return null
    
    const speedMultiplier = SPEED_MULTIPLIERS[data.speed ?? "normal"]
    const adjustedDuration = data.duration * speedMultiplier
    
    return getAnimateMotionProps({
      duration: adjustedDuration,
      direction: data.direction ?? "forward",
      repeat: data.repeat ?? "indefinite",
      path,
    })
  }, [data.isAnimating, data.duration, data.direction, data.repeat, data.speed, path])

  // Get flow type configuration
  const flowTypeConfig = FLOW_TYPE_CONFIG[data.flowType ?? "default"]

  // Memoize edge styling
  const edgeStyle = useMemo(() => {
    const baseStyle = {
      stroke: data.color || flowTypeConfig.color,
      strokeWidth: data.strokeWidth || flowTypeConfig.strokeWidth,
      fill: "none",
      opacity: data.isAnimating ? 1 : 0.6,
      transition: "opacity 0.3s ease",
      ...style,
    }

    // Apply visual style
    switch (data.style) {
      case "dashed":
        return { ...baseStyle, strokeDasharray: "8,4" }
      case "dotted":
        return { ...baseStyle, strokeDasharray: "2,3" }
      case "gradient":
        return { ...baseStyle, stroke: `url(#gradient-${id})` }
      default:
        return baseStyle
    }
  }, [data.color, data.strokeWidth, data.style, data.isAnimating, style, flowTypeConfig, id])

  const Shape = shapes[data.shape]

  return (
    <>
      {/* Gradient definition for gradient style */}
      {data.style === "gradient" && (
        <defs>
          <linearGradient id={`gradient-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={flowTypeConfig.color} stopOpacity="0.4" />
            <stop offset="50%" stopColor={flowTypeConfig.color} stopOpacity="1" />
            <stop offset="100%" stopColor={flowTypeConfig.color} stopOpacity="0.4" />
          </linearGradient>
        </defs>
      )}
      
      {/* Edge path */}
      <path
        id={id}
        d={path}
        style={edgeStyle}
        className="react-flow__edge-path"
        markerEnd={markerEnd}
        markerStart={markerStart}
      />
      
      {/* Animated shape */}
      {data.isAnimating && animateMotionProps && (
        <Shape 
          animateMotionProps={animateMotionProps}
          size={data.shapeSize}
          color={data.shapeColor}
        />
      )}
    </>
  )
}

type AnimateMotionProps = {
  dur: string
  keyTimes: string
  keyPoints: string
  repeatCount: number | "indefinite"
  path: string
}

type AnimatedSvg = FC<{ 
  animateMotionProps: AnimateMotionProps
  size?: number
  color?: string
}>

const shapes = {
  // Enhanced dot with size and color support
  dot: ({ animateMotionProps, size = 1, color = "#10b981" }) => {
    const radius = 3 * size
    return (
      <g>
        <circle r={radius} fill={color} opacity="0.8">
          <animate attributeName="r" values={`${radius * 0.7};${radius * 1.3};${radius * 0.7}`} dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite" />
        </circle>
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Simple circle with customization
  circle: ({ animateMotionProps, size = 1, color = "#ff0073" }) => (
    <circle r={5 * size} fill={color}>
      <animateMotion {...animateMotionProps} />
    </circle>
  ),

  // Enhanced package icon
  package: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.8
    return (
      <g fill={color || "#dfc7b1"} stroke="#2b2a2a" transform={`translate(-10,-10) scale(${scale})`}>
        <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
        <path d="M12 22V12" />
        <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Enhanced data shape
  data: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.9
    const fillColor = color || "#8b5cf6"
    return (
      <g fill={fillColor} stroke="#7c3aed" strokeWidth="1.5" transform={`translate(-8,-8) scale(${scale})`}>
        <ellipse cx="8" cy="4" rx="6" ry="2" fill={fillColor} opacity="0.8" />
        <rect x="2" y="4" width="12" height="8" fill={fillColor} />
        <ellipse cx="8" cy="12" rx="6" ry="2" fill={fillColor} opacity="0.8" />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // HTTP request shape
  request: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.8
    const fillColor = color || "#ef4444"
    return (
      <g transform={`translate(-12,-6) scale(${scale})`}>
        <rect x="2" y="2" width="20" height="8" rx="2" fill={fillColor} opacity="0.8" />
        <text x="12" y="8" fontSize="6" fill="white" textAnchor="middle" fontWeight="bold">
          REQ
        </text>
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // HTTP response shape
  response: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.8
    const fillColor = color || "#10b981"
    return (
      <g transform={`translate(-12,-6) scale(${scale})`}>
        <rect x="2" y="2" width="20" height="8" rx="2" fill={fillColor} opacity="0.8" />
        <text x="12" y="8" fontSize="6" fill="white" textAnchor="middle" fontWeight="bold">
          200
        </text>
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Signal/network shape with enhanced animation
  signal: ({ animateMotionProps, size = 1, color }) => {
    const scale = size
    const strokeColor = color || "#06b6d4"
    return (
      <g stroke={strokeColor} fill="none" strokeWidth="1.5" transform={`translate(-8,-8) scale(${scale})`}>
        <circle cx="8" cy="8" r="2" fill={strokeColor} />
        <circle cx="8" cy="8" r="4" opacity="0.6">
          <animate attributeName="r" values="2;6;2" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="8" cy="8" r="6" opacity="0.4">
          <animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" begin="0.7s" />
          <animate attributeName="opacity" values="0.6;0.1;0.6" dur="2s" repeatCount="indefinite" begin="0.7s" />
        </circle>
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Modern arrow with gradient
  arrow: ({ animateMotionProps, size = 1, color }) => {
    const scale = size
    const fillColor = color || "#8b5cf6"
    return (
      <g transform={`translate(-10,-4) scale(${scale})`}>
        <defs>
          <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={fillColor} />
            <stop offset="100%" stopColor={fillColor} stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <path d="M2 4h12l4 4-4 4H2l4-4z" fill="url(#arrowGradient)" stroke={fillColor} strokeWidth="1" />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Enhanced pulse with multiple rings
  pulse: ({ animateMotionProps, size = 1, color }) => {
    const scale = size
    const pulseColor = color || "#f97316"
    return (
      <g transform={`translate(-6,-6) scale(${scale})`}>
        <circle cx="6" cy="6" r="2" fill={pulseColor} />
        {[1, 2, 3].map(i => (
          <circle 
            key={i}
            cx="6" 
            cy="6" 
            r="4" 
            fill="none" 
            stroke={pulseColor} 
            strokeWidth="1" 
            opacity="0.6"
          >
            <animate attributeName="r" values="2;12;2" dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
            <animate attributeName="opacity" values="0.8;0;0.8" dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`} />
          </circle>
        ))}
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Authentication/security shape
  auth: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.9
    const fillColor = color || "#fbbf24"
    return (
      <g transform={`translate(-8,-8) scale(${scale})`}>
        <rect x="2" y="6" width="12" height="6" rx="1" fill={fillColor} opacity="0.9" />
        <circle cx="8" cy="5" r="3" fill="none" stroke={fillColor} strokeWidth="2" />
        <circle cx="8" cy="9" r="1" fill="white" />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Error/alert shape with pulsing effect
  error: ({ animateMotionProps, size = 1, color }) => {
    const scale = size
    const fillColor = color || "#ef4444"
    return (
      <g transform={`translate(-8,-8) scale(${scale})`}>
        <circle cx="8" cy="8" r="6" fill={fillColor} opacity="0.8">
          <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1s" repeatCount="indefinite" />
        </circle>
        <path d="M8 4v4M8 10v1" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Configuration/settings shape
  config: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.9
    const fillColor = color || "#6b7280"
    return (
      <g transform={`translate(-8,-8) scale(${scale})`}>
        <circle cx="8" cy="8" r="3" fill={fillColor} />
        <g stroke={fillColor} strokeWidth="2" strokeLinecap="round">
          <path d="M8 1v2M8 13v2M15 8h-2M3 8H1" />
          <path d="M13.5 3.5l-1.4 1.4M4.9 11.1l-1.4 1.4M13.5 12.5l-1.4-1.4M4.9 4.9L3.5 3.5" />
        </g>
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Database shape
  database: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.8
    const fillColor = color || "#8b5cf6"
    return (
      <g transform={`translate(-6,-8) scale(${scale})`}>
        <ellipse cx="6" cy="3" rx="5" ry="2" fill={fillColor} />
        <rect x="1" y="3" width="10" height="8" fill={fillColor} opacity="0.8" />
        <ellipse cx="6" cy="11" rx="5" ry="2" fill={fillColor} />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },

  // Cloud shape  
  cloud: ({ animateMotionProps, size = 1, color }) => {
    const scale = size * 0.7
    const fillColor = color || "#06b6d4"
    return (
      <g transform={`translate(-12,-6) scale(${scale})`}>
        <path 
          d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" 
          fill={fillColor} 
          opacity="0.8"
        />
        <animateMotion {...animateMotionProps} />
      </g>
    )
  },
} satisfies Record<string, AnimatedSvg>

/**
 * Chooses which of React Flow's edge path algorithms to use based on the provided type.
 */
function getPath({
  type,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: {
  type: "bezier" | "smoothstep" | "step" | "straight"
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  sourcePosition: Position
  targetPosition: Position
}) {
  switch (type) {
    case "bezier":
      return getBezierPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
      })

    case "smoothstep":
      return getSmoothStepPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
      })

    case "step":
      return getSmoothStepPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
        borderRadius: 0,
      })

    case "straight":
      return getStraightPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
      })
  }
}

/**
 * Construct the props for an `<animateMotion />` element.
 */
function getAnimateMotionProps({
  duration,
  direction,
  repeat,
  path,
}: {
  duration: number
  direction: "forward" | "reverse" | "alternate" | "alternate-reverse"
  repeat: number | "indefinite"
  path: string
}): AnimateMotionProps {
  const base = {
    path,
    repeatCount: repeat,
    calcMode: "linear" as const,
  }

  switch (direction) {
    case "forward":
      return {
        ...base,
        dur: `${duration}s`,
        keyTimes: "0;1",
        keyPoints: "0;1",
      }

    case "reverse":
      return {
        ...base,
        dur: `${duration}s`,
        keyTimes: "0;1",
        keyPoints: "1;0",
      }

    case "alternate":
      return {
        ...base,
        dur: `${duration * 2}s`,
        keyTimes: "0;0.5;1",
        keyPoints: "0;1;0",
      }

    case "alternate-reverse":
      return {
        ...base,
        dur: `${duration * 2}s`,
        keyTimes: "0;0.5;1",
        keyPoints: "1;0;1",
      }
  }
}

// Export shape names for external use
export const AVAILABLE_SHAPES = Object.keys(shapes) as Array<keyof typeof shapes>
export const FLOW_TYPES = Object.keys(FLOW_TYPE_CONFIG) as Array<keyof typeof FLOW_TYPE_CONFIG>