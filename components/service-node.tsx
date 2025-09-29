"use client"

import { Handle, Position } from "@xyflow/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useState, useMemo } from "react"
import {
  Server,
  Globe,
  Shield,
  Database,
  Cpu,
  Cloud,
  GitBranch,
  Key,
  Settings,
  Smartphone,
  Zap,
  Users,
  Search,
  Lock,
  AlertCircle,
  Activity,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react"

const iconMap = {
  client: Smartphone,
  edge: Cloud,
  dns: Globe,
  loadbalancer: Zap,
  gateway: Shield,
  discovery: Search,
  aggregator: Cpu,
  microservice: Server,
  config: Settings,
  security: Key,
  cicd: GitBranch,
  database: Database,
  identity: Users,
  cluster: Server,
  auth: Lock,
  default: Server,
} as const

const statusConfig = {
  healthy: {
    color: "bg-green-500",
    borderClass: "border-green-500/50",
    shadowClass: "shadow-green-500/20",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    icon: CheckCircle,
    pulse: false,
  },
  warning: {
    color: "bg-yellow-500",
    borderClass: "border-yellow-500/50",
    shadowClass: "shadow-yellow-500/20",
    badgeClass: "bg-yellow-100 text-yellow-800 border-yellow-300",
    icon: AlertCircle,
    pulse: false,
  },
  error: {
    color: "bg-red-500",
    borderClass: "border-red-500/50",
    shadowClass: "shadow-red-500/20",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
    icon: XCircle,
    pulse: false,
  },
  active: {
    color: "bg-blue-500",
    borderClass: "border-blue-500/50",
    shadowClass: "shadow-blue-500/20",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    icon: Activity,
    pulse: false,
  },
  authorized: {
    color: "bg-green-400",
    borderClass: "border-green-400/50",
    shadowClass: "shadow-green-400/20",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    icon: CheckCircle,
    pulse: false,
  },
  unauthorized: {
    color: "bg-red-400",
    borderClass: "border-red-400/50",
    shadowClass: "shadow-red-400/20",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
    icon: XCircle,
    pulse: false,
  },
  idle: {
    color: "bg-gray-400",
    borderClass: "border-gray-400/50",
    shadowClass: "shadow-gray-400/20",
    badgeClass: "bg-gray-100 text-gray-800 border-gray-300",
    icon: Activity,
    pulse: false,
  },
  processing: {
    color: "bg-orange-500",
    borderClass: "border-orange-500/50",
    shadowClass: "shadow-orange-500/20",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-300",
    icon: Loader2,
    pulse: true,
  },
} as const

type IconType = keyof typeof iconMap
type StatusType = keyof typeof statusConfig

interface ServiceNodeProps {
  data: {
    label: string
    type?: IconType
    // Enhanced image properties
    imageUrl?: string
    imageAlt?: string
    imageFit?: "contain" | "cover" | "fill" | "none" | "scale-down"
    imageSize?: "small" | "medium" | "large" | "custom"
    customImageSize?: { width: number; height: number }
    showImageBorder?: boolean
    imageBorderRadius?: "none" | "sm" | "md" | "lg" | "full"
    // Content properties
    description?: string
    status: StatusType
    metrics?: Record<string, string>
    services?: string[] // For cluster/service mesh nodes
    // Layout & styling
    showStatusBadge?: boolean
    showStatusIcon?: boolean
    compact?: boolean
    variant?: "default" | "minimal" | "detailed"
    className?: string
    // Interaction
    tooltip?: string
  }
  selected?: boolean
}

export function ServiceNode({ data, selected }: ServiceNodeProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)
  
  // Get icon component
  const Icon = useMemo(() => {
    if (data.type && iconMap[data.type]) {
      return iconMap[data.type]
    }
    return iconMap.default
  }, [data.type])

  // Get status configuration
  const statusStyle = statusConfig[data.status] || statusConfig.idle
  const StatusIcon = statusStyle.icon

  // Determine image dimensions
  const imageDimensions = useMemo(() => {
    if (data.customImageSize) {
      return {
        width: data.customImageSize.width,
        height: data.customImageSize.height,
      }
    }
    
    const sizeMap = {
      small: { width: 32, height: 32 },
      medium: { width: 48, height: 48 },
      large: { width: 64, height: 64 },
      custom: data.customImageSize || { width: 48, height: 48 },
    }
    
    return sizeMap[data.imageSize || "medium"]
  }, [data.imageSize, data.customImageSize])

  // Get image border radius class
  const getImageBorderRadius = () => {
    const radiusMap = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    }
    return radiusMap[data.imageBorderRadius || "md"]
  }

  // Build card className
  const cardClassName = useMemo(() => {
    const baseClass = "relative overflow-hidden transition-all duration-300 hover:shadow-lg"
    const variantClass = {
      default: "bg-gradient-to-br from-card/90 to-card",
      minimal: "bg-card/80 backdrop-blur-sm",
      detailed: "bg-gradient-to-br from-card via-card/95 to-card/90",
    }[data.variant || "default"]
    
    const sizeClass = data.compact ? "min-w-[180px] p-3" : "min-w-[220px] p-4"
    const borderClass = `border ${statusStyle.borderClass} ${statusStyle.shadowClass}`
    const selectedClass = selected ? "ring-2 ring-primary ring-offset-2 scale-105" : "hover:scale-[1.02]"
    const customClass = data.className || ""
    const animationClass = statusStyle.pulse ? "animate-pulse" : ""
    
    return `${baseClass} ${variantClass} ${sizeClass} ${borderClass} ${selectedClass} ${customClass} ${animationClass} shadow-md`
  }, [data.compact, data.className, data.variant, selected, statusStyle])

  // Handle image loading and error
  const handleImageError = () => {
    setImageError(true)
    setImageLoading(false)
  }

  const handleImageLoad = () => {
    setImageLoading(false)
  }

  // Render icon or image
  const renderVisual = () => {
    const containerClass = `relative flex items-center justify-center ${data.showImageBorder ? 'ring-2 ring-border' : ''} ${getImageBorderRadius()}`
    
    if (data.imageUrl && !imageError) {
      return (
        <div 
          className={containerClass}
          style={{
            width: imageDimensions.width,
            height: imageDimensions.height,
          }}
        >
          {/* Loading state */}
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50 rounded">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          )}
          
          {/* Image */}
          <img
            src={data.imageUrl}
            alt={data.imageAlt || data.label}
            onError={handleImageError}
            onLoad={handleImageLoad}
            className={`${getImageBorderRadius()} transition-opacity duration-200 ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            style={{
              width: "100%",
              height: "100%",
              objectFit: data.imageFit || "contain",
            }}
          />
          
          {/* Status indicator overlay */}
          <div className="absolute -top-1 -right-1 flex items-center justify-center">
            <div className={`w-4 h-4 rounded-full ${statusStyle.color} border-2 border-background shadow-sm`} />
            {data.showStatusIcon && (
              <StatusIcon className="w-2 h-2 text-white absolute" />
            )}
          </div>
        </div>
      )
    }

    // Fallback to icon
    return (
      <div className={`relative ${containerClass}`} style={imageDimensions}>
        <div className="flex items-center justify-center w-full h-full">
          {imageError && (
            <AlertCircle className="w-3 h-3 text-destructive absolute top-0 left-0" />
          )}
          <Icon className={`w-${data.compact ? '6' : '8'} h-${data.compact ? '6' : '8'} text-primary`} />
        </div>
        <div className="absolute -top-1 -right-1 flex items-center justify-center">
          <div className={`w-4 h-4 rounded-full ${statusStyle.color} border-2 border-background shadow-sm`} />
          {data.showStatusIcon && (
            <StatusIcon className="w-2 h-2 text-white absolute" />
          )}
        </div>
      </div>
    )
  }

  return (
    <Card className={cardClassName}>
      {/* Connection handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="top" 
        className="w-3 h-3 !bg-primary/50 hover:!bg-primary transition-colors border-2 border-white" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="bottom" 
        className="w-3 h-3 !bg-primary/50 hover:!bg-primary transition-colors border-2 border-white" 
      />
      <Handle 
        type="target" 
        position={Position.Left} 
        id="left" 
        className="w-3 h-3 !bg-primary/50 hover:!bg-primary transition-colors border-2 border-white" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        id="right" 
        className="w-3 h-3 !bg-primary/50 hover:!bg-primary transition-colors border-2 border-white" 
      />

      <div className="flex items-start gap-3">
        {renderVisual()}

        <div className="flex-1 min-w-0 space-y-2">
          {/* Header */}
          <div>
            <h3 className={`font-semibold ${data.compact ? 'text-xs' : 'text-sm'} text-foreground truncate`}>
              {data.label}
            </h3>
            
            {data.description && (
              <p className={`${data.compact ? 'text-xs' : 'text-xs'} text-muted-foreground mt-0.5 line-clamp-2`}>
                {data.description}
              </p>
            )}
          </div>

          {/* Status Badge */}
          {data.showStatusBadge !== false && (
            <Badge 
              className={`${data.compact ? 'text-xs px-2 py-0.5' : 'text-xs px-2 py-1'} ${statusStyle.badgeClass} border font-medium`}
            >
              <StatusIcon className={`w-3 h-3 mr-1 ${statusStyle.pulse ? 'animate-spin' : ''}`} />
              {data.status}
            </Badge>
          )}

          {/* Services List (for clusters) */}
          {data.services && data.services.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs font-medium text-muted-foreground">Services:</div>
              <div className="flex flex-wrap gap-1">
                {data.services.slice(0, data.compact ? 2 : 3).map((service, index) => (
                  <Badge key={index} variant="outline" className="text-xs px-1.5 py-0.5">
                    {service}
                  </Badge>
                ))}
                {data.services.length > (data.compact ? 2 : 3) && (
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                    +{data.services.length - (data.compact ? 2 : 3)}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Metrics */}
          {data.metrics && Object.keys(data.metrics).length > 0 && (
            <div className="space-y-1">
              {data.variant === "detailed" && (
                <div className="text-xs font-medium text-muted-foreground">Metrics:</div>
              )}
              <div className="space-y-1">
                {Object.entries(data.metrics)
                  .slice(0, data.compact ? 2 : data.variant === "minimal" ? 2 : undefined)
                  .map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center gap-2">
                      <span className="text-xs text-muted-foreground truncate flex-1">{key}</span>
                      <Badge variant="outline" className="text-xs px-1.5 py-0.5 font-mono shrink-0 min-w-0">
                        <span className="truncate">{value}</span>
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

// Export types for external use
export type { ServiceNodeProps, IconType, StatusType }

export default ServiceNode