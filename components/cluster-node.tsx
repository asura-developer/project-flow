"use client"

import { Handle, Position } from "@xyflow/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Box, 
  Network, 
  Shield, 
  Server, 
  Database, 
  Cloud,
  AlertCircle,
  CheckCircle,
  XCircle,
  Activity,
  Loader2,
  Settings,
  Zap
} from "lucide-react"
import { useState, useMemo } from "react"

const statusConfig = {
  healthy: {
    color: "bg-green-500",
    borderClass: "border-green-500/50",
    shadowClass: "shadow-green-500/20",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    icon: CheckCircle,
  },
  warning: {
    color: "bg-yellow-500",
    borderClass: "border-yellow-500/50", 
    shadowClass: "shadow-yellow-500/20",
    badgeClass: "bg-yellow-100 text-yellow-800 border-yellow-300",
    icon: AlertCircle,
  },
  error: {
    color: "bg-red-500",
    borderClass: "border-red-500/50",
    shadowClass: "shadow-red-500/20",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
    icon: XCircle,
  },
  active: {
    color: "bg-blue-500",
    borderClass: "border-blue-500/50",
    shadowClass: "shadow-blue-500/20",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    icon: Activity,
  },
  authorized: {
    color: "bg-green-400",
    borderClass: "border-green-400/50",
    shadowClass: "shadow-green-400/20",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    icon: CheckCircle,
  },
  unauthorized: {
    color: "bg-red-400",
    borderClass: "border-red-400/50",
    shadowClass: "shadow-red-400/20",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
    icon: XCircle,
  },
  idle: {
    color: "bg-gray-400",
    borderClass: "border-gray-400/50",
    shadowClass: "shadow-gray-400/20",
    badgeClass: "bg-gray-100 text-gray-800 border-gray-300",
    icon: Activity,
  },
  processing: {
    color: "bg-orange-500",
    borderClass: "border-orange-500/50",
    shadowClass: "shadow-orange-500/20",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-300",
    icon: Loader2,
  },
} as const

const serviceIcons = {
  network: Network,
  security: Shield,
  storage: Database,
  compute: Server,
  monitoring: Activity,
  config: Settings,
  gateway: Zap,
  mesh: Network,
  default: Box,
} as const

interface ClusterNodeProps {
  data: {
    label: string
    type: string
    // Image properties
    imageUrl?: string
    imageAlt?: string
    imageSize?: "small" | "medium" | "large"
    customImageSize?: { width: number; height: number }
    imageFit?: "contain" | "cover" | "fill" | "none" | "scale-down"
    showImageBorder?: boolean
    // Content properties
    description: string
    status: keyof typeof statusConfig
    services?: string[]
    metrics?: Record<string, string>
    // Layout options
    variant?: "default" | "compact" | "detailed"
    showStatusIcon?: boolean
    maxServices?: number
    className?: string
  }
  selected?: boolean
}

export function ClusterNode({ data, selected }: ClusterNodeProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  const statusStyle = statusConfig[data.status] || statusConfig.idle
  const StatusIcon = statusStyle.icon

  // Get image dimensions
  const imageDimensions = useMemo(() => {
    if (data.customImageSize) return data.customImageSize
    
    const sizeMap = {
      small: { width: 24, height: 24 },
      medium: { width: 32, height: 32 },
      large: { width: 40, height: 40 },
    }
    
    return sizeMap[data.imageSize || "medium"]
  }, [data.imageSize, data.customImageSize])

  // Get card className
  const getCardClassName = () => {
    const baseClass = "transition-all duration-300 hover:shadow-lg"
    const variantClass = {
      default: "min-w-[300px] p-4 bg-gradient-to-br from-purple-500/5 to-pink-500/5",
      compact: "min-w-[250px] p-3 bg-gradient-to-br from-purple-500/5 to-pink-500/5",
      detailed: "min-w-[320px] p-4 bg-gradient-to-br from-purple-500/8 to-pink-500/8",
    }[data.variant || "default"]
    
    const borderClass = `border ${statusStyle.borderClass} ${statusStyle.shadowClass}`
    const selectedClass = selected ? "ring-2 ring-primary ring-offset-2 scale-105" : "hover:scale-[1.02]"
    const customClass = data.className || ""
    const processingClass = data.status === "processing" ? "animate-pulse" : ""
    
    return `${baseClass} ${variantClass} ${borderClass} ${selectedClass} ${customClass} ${processingClass} shadow-md`
  }

  // Handle image events
  const handleImageError = () => {
    setImageError(true)
    setImageLoading(false)
  }

  const handleImageLoad = () => {
    setImageLoading(false)
  }

  // Render main icon/image
  const renderMainIcon = () => {
    if (data.imageUrl && !imageError) {
      return (
        <div 
          className={`relative flex items-center justify-center ${data.showImageBorder ? 'ring-2 ring-border rounded-md' : ''}`}
          style={imageDimensions}
        >
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50 rounded">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          )}
          <img
            src={data.imageUrl}
            alt={data.imageAlt || data.label}
            onError={handleImageError}
            onLoad={handleImageLoad}
            className={`rounded transition-opacity duration-200 ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
            style={{
              width: "100%",
              height: "100%",
              objectFit: data.imageFit || "contain",
            }}
          />
        </div>
      )
    }

    // Fallback to Box icon
    return (
      <div className="relative">
        {imageError && <AlertCircle className="w-3 h-3 text-destructive absolute -top-1 -left-1" />}
        <Box className="w-8 h-8 text-purple-500" />
      </div>
    )
  }

  // Get service icon based on service name
  const getServiceIcon = (serviceName: string, index: number) => {
    const lowerService = serviceName.toLowerCase()
    
    if (lowerService.includes('network') || lowerService.includes('mesh') || lowerService.includes('traffic')) {
      return serviceIcons.network
    }
    if (lowerService.includes('security') || lowerService.includes('auth') || lowerService.includes('tls')) {
      return serviceIcons.security  
    }
    if (lowerService.includes('storage') || lowerService.includes('database') || lowerService.includes('data')) {
      return serviceIcons.storage
    }
    if (lowerService.includes('compute') || lowerService.includes('processing')) {
      return serviceIcons.compute
    }
    if (lowerService.includes('monitor') || lowerService.includes('observ') || lowerService.includes('metric')) {
      return serviceIcons.monitoring
    }
    if (lowerService.includes('config') || lowerService.includes('setting')) {
      return serviceIcons.config
    }
    if (lowerService.includes('gateway') || lowerService.includes('proxy')) {
      return serviceIcons.gateway
    }
    
    // Fallback to cycling through icons
    const iconKeys = Object.keys(serviceIcons) as Array<keyof typeof serviceIcons>
    return serviceIcons[iconKeys[index % (iconKeys.length - 1)]] || serviceIcons.default
  }

  const maxServices = data.maxServices || (data.variant === "compact" ? 3 : 5)
  const displayServices = data.services?.slice(0, maxServices) || []
  const remainingCount = (data.services?.length || 0) - maxServices

  return (
    <Card className={getCardClassName()}>
      {/* Connection handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="top" 
        className="w-3 h-3 border-2 border-white bg-purple-500 hover:bg-purple-600 transition-colors" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="bottom" 
        className="w-3 h-3 border-2 border-white bg-purple-500 hover:bg-purple-600 transition-colors" 
      />
      <Handle 
        type="target" 
        position={Position.Left} 
        id="left" 
        className="w-3 h-3 border-2 border-white bg-purple-500 hover:bg-purple-600 transition-colors" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        id="right" 
        className="w-3 h-3 border-2 border-white bg-purple-500 hover:bg-purple-600 transition-colors" 
      />

      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center gap-3">
          {renderMainIcon()}
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-foreground truncate ${
              data.variant === "compact" ? "text-sm" : "text-base"
            }`}>
              {data.label}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-3 h-3 rounded-full ${statusStyle.color} border-2 border-background shadow-sm`} />
              {data.showStatusIcon && (
                <StatusIcon className={`w-3 h-3 text-muted-foreground ${
                  data.status === "processing" ? "animate-spin" : ""
                }`} />
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <p className={`text-muted-foreground leading-relaxed ${
          data.variant === "compact" ? "text-xs" : "text-sm"
        }`}>
          {data.description}
        </p>

        {/* Status Badge */}
        <div className="flex items-center justify-between">
          <Badge className={`${data.variant === "compact" ? "text-xs px-2 py-0.5" : "text-xs px-2 py-1"} ${statusStyle.badgeClass} border font-medium`}>
            <StatusIcon className={`w-3 h-3 mr-1 ${data.status === "processing" ? "animate-spin" : ""}`} />
            {data.status}
          </Badge>
          <span className="text-xs text-muted-foreground capitalize">
            {data.type}
          </span>
        </div>

        {/* Metrics */}
        {data.metrics && Object.keys(data.metrics).length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-border/50">
            <div className="text-xs font-medium text-muted-foreground">Metrics</div>
            <div className="grid gap-1">
              {Object.entries(data.metrics).slice(0, data.variant === "compact" ? 2 : 4).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground truncate flex-1 mr-2">{key}</span>
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5 font-mono shrink-0">
                    {value}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Services/Components */}
        {displayServices.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border/50">
            <h4 className="text-xs font-medium text-muted-foreground">Components</h4>
            <div className="grid gap-1.5">
              {displayServices.map((service, index) => {
                const ServiceIcon = getServiceIcon(service, index)
                return (
                  <div key={index} className="flex items-center gap-2 p-2 bg-card/50 rounded-md text-xs hover:bg-card/80 transition-colors">
                    <ServiceIcon className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="flex-1 truncate">{service}</span>
                    <Badge variant="secondary" className="text-xs px-1.5 py-0.5 shrink-0">
                      Active
                    </Badge>
                  </div>
                )
              })}
              
              {remainingCount > 0 && (
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md text-xs">
                  <Box className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    +{remainingCount} more component{remainingCount !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}