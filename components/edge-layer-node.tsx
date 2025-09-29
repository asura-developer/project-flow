"use client"

import { Handle, Position } from "@xyflow/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Cloud, Shield, Zap, AlertTriangle } from "lucide-react"
import { useEffect, useState } from "react"

const statusColors = {
  healthy: "bg-green-500",
  warning: "bg-yellow-500",
  error: "bg-red-500",
  active: "bg-blue-500",
  authorized: "bg-green-400",
  unauthorized: "bg-red-400",
  idle: "bg-gray-400",
  processing: "bg-orange-500 animate-pulse",
}

const statusBadgeVariants = {
  healthy: "bg-green-100 text-green-800 border-green-300",
  warning: "bg-yellow-100 text-yellow-800 border-yellow-300",
  error: "bg-red-100 text-red-800 border-red-300",
  active: "bg-blue-100 text-blue-800 border-blue-300",
  authorized: "bg-green-100 text-green-800 border-green-300",
  unauthorized: "bg-red-100 text-red-800 border-red-300",
  idle: "bg-gray-100 text-gray-800 border-gray-300",
  processing: "bg-orange-100 text-orange-800 border-orange-300",
}

interface EdgeLayerNodeProps {
  data: {
    label: string
    type: string
    imageUrl?: string
    description: string
    status: keyof typeof statusColors
    metrics?: Record<string, string>
  }
}

export function EdgeLayerNode({ data }: EdgeLayerNodeProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  const getCardClassName = () => {
    const baseClass =
      "min-w-[280px] max-w-[320px] p-4 bg-gradient-to-br from-slate-50/80 to-blue-50/80 dark:from-slate-800/80 dark:to-blue-900/80 border shadow-lg transition-all duration-300 hover:shadow-xl"

    switch (data.status) {
      case "processing":
        return `${baseClass} border-orange-400/50 shadow-orange-500/20 hover:shadow-orange-500/30`
      case "active":
        return `${baseClass} border-blue-400/50 shadow-blue-500/20 hover:shadow-blue-500/30`
      case "error":
      case "unauthorized":
        return `${baseClass} border-red-400/50 shadow-red-500/20 hover:shadow-red-500/30`
      case "healthy":
      case "authorized":
        return `${baseClass} border-green-400/50 shadow-green-500/20 hover:shadow-green-500/30`
      case "warning":
        return `${baseClass} border-yellow-400/50 shadow-yellow-500/20 hover:shadow-yellow-500/30`
      default:
        return `${baseClass} border-gray-400/50 shadow-gray-500/20`
    }
  }

  const getFallbackIcon = () => {
    switch (data.type) {
      case "security":
      case "waf":
      case "firewall":
        return Shield
      case "loadbalancer":
      case "gateway":
        return Zap
      default:
        return Cloud
    }
  }

  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (data.imageUrl) {
      setImageUrl(data.imageUrl);
      setImageError(false);
      setImageLoading(true);
    }
  },[])

  const FallbackIcon = getFallbackIcon()

  const renderIcon = () => {
    if (!imageUrl || imageError) {
      return <FallbackIcon className="w-8 h-8 text-blue-500 dark:text-blue-400" />
    }

    return (
      <div className="relative w-8 h-8 flex items-center justify-center">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <img
          src={imageUrl}
          alt={`${data.label} icon`}
          className={`w-8 h-8 object-contain transition-opacity duration-200 ${
            imageLoading ? 'opacity-0' : 'opacity-100'
          }`}
          onLoad={() => setImageLoading(false)}
          onError={() => {
            setImageError(true)
            setImageLoading(false)
          }}
        />
      </div>
    )
  }

  const getStatusIcon = () => {
    if (data.status === "error" || data.status === "unauthorized") {
      return <AlertTriangle className="w-3 h-3 text-red-500" />
    }
    if (data.status === "warning") {
      return <AlertTriangle className="w-3 h-3 text-yellow-500" />
    }
    return null
  }

  return (
    <Card className={getCardClassName()}>
      {/* Connection Handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="top" 
        className="w-3 h-3 border-2 border-white bg-blue-500" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="bottom" 
        className="w-3 h-3 border-2 border-white bg-blue-500" 
      />
      <Handle 
        type="target" 
        position={Position.Left} 
        id="left" 
        className="w-3 h-3 border-2 border-white bg-blue-500" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        id="right" 
        className="w-3 h-3 border-2 border-white bg-blue-500" 
      />

      <div className="space-y-3">
        {/* Header with Icon and Status */}
        <div className="flex items-center gap-3">
          {renderIcon()}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate">{data.label}</h3>
            <div className="flex items-center gap-1 mt-1">
              <div className={`w-2 h-2 rounded-full ${statusColors[data.status]} border border-white shadow-sm`} />
              {getStatusIcon()}
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground leading-relaxed">
          {data.description}
        </p>

        {/* Status Badge */}
        <div className="flex items-center justify-between">
          <Badge 
            className={`text-xs px-2 py-1 capitalize font-medium ${statusBadgeVariants[data.status]}`}
          >
            {data.status}
          </Badge>
          <span className="text-xs text-muted-foreground capitalize">
            {data.type}
          </span>
        </div>

        {/* Service Features (if applicable) */}
        {(data.type === "security" || data.type === "waf" || data.type === "gateway") && (
          <div className="grid grid-cols-2 gap-1">
            <div className="flex items-center gap-1 p-1.5 bg-card/50 rounded text-xs">
              <Shield className="w-3 h-3 text-green-500" />
              <span className="text-muted-foreground">Protected</span>
            </div>
            <div className="flex items-center gap-1 p-1.5 bg-card/50 rounded text-xs">
              <Zap className="w-3 h-3 text-yellow-500" />
              <span className="text-muted-foreground">Active</span>
            </div>
          </div>
        )}

        {/* Metrics */}
        {data.metrics && Object.keys(data.metrics).length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-border/50">
            <div className="text-xs font-medium text-muted-foreground">Metrics</div>
            <div className="grid gap-1">
              {Object.entries(data.metrics).slice(0, 3).map(([key, value]) => (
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
      </div>
    </Card>
  )
}