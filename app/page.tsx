"use client"

import {useState, useCallback} from "react"
import {Background, ReactFlow, useNodesState, useEdgesState} from "@xyflow/react"
import type {Node, Edge} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import LabeledGroupNode from "@/components/labeled-group-node"
import {ServiceNode} from "@/components/service-node"
import {EdgeLayerNode} from "@/components/edge-layer-node"
import {ClusterNode} from "@/components/cluster-node"
import {AnimatedSvgEdge} from "@/components/animated-svg-edge"
import {Button} from "@/components/ui/button"
import {Play, Pause, RotateCcw} from "lucide-react"
import {LoadingNode} from "@/components/LoadingNode"

const nodeTypes = {
    labeledGroupNode: LabeledGroupNode,
    serviceNode: ServiceNode,
    edgeLayer: EdgeLayerNode,
    cluster: ClusterNode,
    loadingNode: LoadingNode,
}

const edgeTypes = {
    animatedSvgEdge: AnimatedSvgEdge,
}

const simulationSteps = [
    // Step 1: Client to Edge Layer
    {edgeIds: ["e3-8", "e2-8"], delay: 0, description: "Client requests to Edge/CDN and DNS"},

    // Step 2: Edge Layer to Firewall
    {edgeIds: ["e5-8", "e6-8"], delay: 1000, description: "DNS and CDN routing to Firewall"},

    // Step 3: Firewall to Load Balancer
    {edgeIds: ["e8-10"], delay: 2000, description: "Firewall processing to Network Load Balancer"},

    // Step 4: Load Balancer to Ingress Pods
    {edgeIds: ["e10-12", "e10-13", "e10-14"], delay: 3000, description: "Load balancing to Ingress Pods"},

    // Step 5: Ingress to Internal Load Balancer
    {edgeIds: ["e12-16", "e13-16", "e14-16"], delay: 4000, description: "Ingress routing to Internal NLB"},

    // Step 6: Internal NLB to Gateway Services
    {edgeIds: ["e16-18", "e16-19", "e16-20"], delay: 5000, description: "Internal routing to Gateway Services"},

    // Step 7: Service Discovery and Authentication Request
    {edgeIds: ["e17-22", "e17-28"], delay: 6000, description: "Service discovery and authentication request"},

    // Step 8: Config and Identity Services
    {
        edgeIds: ["e22-17", "e28-22", "e17-24", "e28-24"],
        delay: 7000,
        description: "Configuration and identity management",
    },

    // Step 9: Config Service Dependencies
    {edgeIds: ["e24-25", "e24-26"], delay: 8000, description: "Config service accessing Vault and GitLab"},

    // Step 10: Authentication Results (Success/Failure)
    {edgeIds: ["e28-33", "e28-34"], delay: 9000, description: "Authentication success/failure responses"},

    // Step 11: Internal service communication after authentication
    {
        edgeIds: ["e29-22", "e17-29", "e29-24"],
        delay: 10000,
        description: "Internal service communication after authentication",
    },

    // Step 12: Error responses back to client
    {
        edgeIds: ["e6-3", "e5-2", "e8-2", "e8-3", "e10-3", "e10-2", "e16-10"],
        delay: 11000,
        description: "Response flow back to client",
    },
]

const defaultNodes: Node[] = [
    // Client Layer
    {
        id: "1",
        position: {x: 200, y: 250},
        data: {label: "Client Applications"},
        width: 300,
        height: 500,
        type: "labeledGroupNode",
    },
    {
        id: "2",
        type: "serviceNode",
        parentId: "1",
        extent: "parent",
        position: {x: 15, y: 280},
        data: {
            label: "API Consumer",
            type: "edge",
            imageUrl: "/icons/api-consumer.svg",
            description: "External API Integration Service",
            status: "idle",
            metrics: {
                "API Calls": "1.2K/min",
                "Avg Response": "45ms",
                "Success Rate": "99.5%"
            },
        },
    },
    {
        id: "3",
        type: "serviceNode",
        parentId: "1",
        extent: "parent",
        position: {x: 15, y: 70},
        data: {
            label: "Web/Mobile Client",
            type: "client",
            imageUrl: "/icons/client-app.svg",
            description: "React Web & React Native Apps",
            status: "idle",
            metrics: {
                "Active Users": "5.2K",
                "Page Load": "1.2s",
                "Session Duration": "8.5min"
            },
        },
    },

    // Edge Layer
    // {
    //   id: "4",
    //   position: { x: 600, y: 200 },
    //   data: { label: "Edge & CDN Services" },
    //   width: 400,
    //   height: 600,
    //   type: "labeledGroupNode",
    // },
    // {
    //   id: "5",
    //   type: "edgeLayer",
    //   parentId: "4",
    //   extent: "parent",
    //   position: { x: 40, y: 330 },
    //   data: {
    //     label: "AWS Route 53",
    //     type: "dns",
    //     imageUrl: "https://hoing.io/storage/2021/09/Route53.84802a879fa71ccd713d41519f28372a1b0061eb.png",
    //     description: "Managed DNS & Health Checking",
    //     status: "idle",
    //     metrics: {
    //       "DNS Queries": "850/min",
    //       "Health Checks": "12",
    //       "Avg Latency": "28ms"
    //     },
    //   },
    // },
    // {
    //   id: "6",
    //   type: "edgeLayer",
    //   parentId: "4",
    //   extent: "parent",
    //   position: { x: 40, y: 60 },
    //   data: {
    //     label: "CloudFront CDN",
    //     type: "edge",
    //     imageUrl: "https://normalblog.net/system/wp-content/uploads/2019/09/cloudfront.png",
    //     description: "Global Content Delivery Network",
    //     status: "idle",
    //     metrics: {
    //       "Cache Hit Ratio": "85%",
    //       "Edge Locations": "225",
    //       "Bandwidth": "450 GB/day"
    //     },
    //   },
    // },

    // Security Layer
    {
        id: "7",
        position: {x: 700, y: 300},
        data: {label: "Security & Firewall"},
        width: 400,
        height: 350,
        type: "labeledGroupNode",
    },
    {
        id: "8",
        type: "edgeLayer",
        parentId: "7",
        extent: "parent",
        position: {x: 40, y: 60},
        data: {
            label: "Cloudflare WAF",
            type: "security",
            imageUrl: "https://www.datocms-assets.com/45470/1631110811-logo-cloudflare.png",
            description: "Web Application Firewall & DDoS Protection",
            status: "idle",
            metrics: {
                "Blocked Attacks": "1.2K",
                "Threat Score": "5/100",
                "Requests": "15K/min"
            }
        },
    },

    // Load Balancer Layer
    {
        id: "9",
        position: {x: 1200, y: 320},
        data: {label: "External Load Balancing"},
        width: 650,
        height: 500,
        type: "labeledGroupNode",
    },
    {
        id: "10",
        type: "edgeLayer",
        parentId: "9",
        extent: "parent",
        position: {x: 40, y: 60},
        data: {
            label: "AWS NLB",
            type: "loadbalancer",
            imageUrl: "https://www.ibm.com/content/dam/adobe-cms/instana/media_logo/AWS-ELB.png/_jcr_content/renditions/cq5dam.web.1280.1280.png",
            description: "Layer 4 Network Load Balancer",
            status: "idle",
            metrics: {
                "Active Connections": "500",
                "Throughput": "10 Gbps",
                "Target Health": "100%"
            },
        },
    },
    {
        id: "50",
        type: "loadingNode",
        parentId: "9",
        extent: "parent",
        position: {x: 30, y: 350},
        data: {
            description: "Cloudflare handles the client request (WAF/CDN/SSL) → sends it to AWS NLB (L4 load balancer with health checks + round-robin) → NLB forwards only to healthy Ingress pods on EKS → Ingress Controller applies routing rules → traffic reaches the right Service and Pod.",
            width: 600,
        },
    },

    // Kubernetes Ingress Layer
    {
        id: "11",
        position: {x: 2200, y: 80},
        data: {label: "Kubernetes Ingress Controllers"},
        width: 400,
        height: 1000,
        type: "labeledGroupNode",
    },
    {
        id: "12",
        type: "edgeLayer",
        parentId: "11",
        extent: "parent",
        position: {x: 40, y: 60},
        data: {
            label: "Nginx Ingress #1",
            type: "gateway",
            imageUrl: "https://miro.medium.com/v2/resize:fit:1400/1*jrd1fUYjh-tfRzkPv7Ykvg.jpeg",
            description: "K8s Ingress Controller - Zone A",
            status: "idle",
            metrics: {
                "RPS": "300",
                "CPU Usage": "35%",
                "Memory": "512MB"
            },
        },
    },
    {
        id: "13",
        type: "edgeLayer",
        parentId: "11",
        extent: "parent",
        position: {x: 40, y: 370},
        data: {
            label: "Nginx Ingress #2",
            type: "gateway",
            imageUrl: "https://miro.medium.com/v2/resize:fit:1400/1*jrd1fUYjh-tfRzkPv7Ykvg.jpeg",
            description: "K8s Ingress Controller - Zone B",
            status: "idle",
            metrics: {
                "RPS": "300",
                "CPU Usage": "32%",
                "Memory": "512MB"
            },
        },
    },
    {
        id: "14",
        type: "edgeLayer",
        parentId: "11",
        extent: "parent",
        position: {x: 40, y: 680},
        data: {
            label: "Nginx Ingress #3",
            type: "gateway",
            imageUrl: "https://miro.medium.com/v2/resize:fit:1400/1*jrd1fUYjh-tfRzkPv7Ykvg.jpeg",
            description: "K8s Ingress Controller - Zone C",
            status: "idle",
            metrics: {
                "RPS": "300",
                "CPU Usage": "38%",
                "Memory": "512MB"
            },
        },
    },

    // Internal Load Balancer
    {
        id: "15",
        position: {x: 2700, y: 294},
        data: {label: "Service Mesh & Internal LB"},
        width: 400,
        height: 550,
        type: "labeledGroupNode",
    },
    {
        id: "16",
        type: "cluster",
        parentId: "15",
        extent: "parent",
        position: {x: 40, y: 60},
        data: {
            label: "Istio Service Mesh",
            type: "cluster",
            imageUrl: "https://raw.githubusercontent.com/collabnix/kubelabs/master/images/k8slogo.png",
            description: "Service Mesh with Circuit Breaking",
            status: "idle",
            services: ["Traffic Management", "Security", "Observability"],
            metrics: {
                "Services": "45",
                "Circuit Breakers": "12",
                "mTLS Coverage": "100%"
            }
        },
    },

    // API Gateway Layer
    {
        id: "17",
        position: {x: 3200, y: 80},
        data: {label: "API Gateway Services"},
        width: 400,
        height: 800,
        type: "labeledGroupNode",
    },
    {
        id: "18",
        type: "edgeLayer",
        parentId: "17",
        extent: "parent",
        position: {x: 40, y: 60},
        data: {
            label: "Kong Gateway #1",
            type: "gateway",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "API Gateway with Rate Limiting",
            status: "idle",
            metrics: {
                "Requests": "500/min",
                "Rate Limited": "2%",
                "Plugins Active": "8"
            },
        },
    },
    {
        id: "19",
        type: "edgeLayer",
        parentId: "17",
        extent: "parent",
        position: {x: 40, y: 300},
        data: {
            label: "Kong Gateway #2",
            type: "gateway",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "API Gateway with Auth Integration",
            status: "idle",
            metrics: {
                "Requests": "500/min",
                "Auth Success": "98.5%",
                "Plugins Active": "8"
            },
        },
    },
    {
        id: "20",
        type: "edgeLayer",
        parentId: "17",
        extent: "parent",
        position: {x: 40, y: 560},
        data: {
            label: "Kong Gateway #3",
            type: "gateway",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "API Gateway with Transform",
            status: "idle",
            metrics: {
                "Requests": "500/min",
                "Transform Time": "2ms",
                "Plugins Active": "8"
            },
        },
    },

    // Service Discovery
    {
        id: "21",
        position: {x: 3700, y: -120},
        data: {label: "Service Discovery"},
        width: 650,
        height: 450,
        type: "labeledGroupNode",
    },
    {
        id: "22",
        type: "serviceNode",
        parentId: "21",
        extent: "parent",
        position: {x: 50, y: 60},
        data: {
            label: "Eureka Server",
            type: "discovery",
            imageUrl: "https://miro.medium.com/v2/1*1Q07AQT1BEKrXmatLjrp4g.png",
            description: "Service Registry & Discovery",
            status: "idle",
            metrics: {
                "Registered": "45 services",
                "Health Check": "99.8%",
                "Heartbeat Interval": "30s"
            },
        },
    },
    {
        id: "51",
        type: "loadingNode",
        parentId: "21",
        extent: "parent",
        position: {x: 30, y: 300},
        data: {
            description: "Eureka is like a phonebook for microservices: services register themselves so others know where to find them, and Eureka keeps track of their health by marking any service that stops sending heartbeats as down. When one service needs another, it asks Eureka for the address instead of hardcoding it, gets back a list of healthy instances, and then picks one (usually round-robin) to handle the request",
            width: 600,
        },
    },

    // Configuration Management
    {
        id: "23",
        position: {x: 3700, y: 850},
        data: {label: "Configuration & Secrets Management"},
        width: 700,
        height: 500,
        type: "labeledGroupNode",
    },
    {
        id: "24",
        type: "serviceNode",
        parentId: "23",
        extent: "parent",
        position: {x: 200, y: 60},
        data: {
            label: "Spring Config Server",
            type: "config",
            imageUrl: "https://miro.medium.com/v2/1*1Q07AQT1BEKrXmatLjrp4g.png",
            description: "Centralized Configuration Management",
            status: "idle",
            metrics: {
                "Environments": "4",
                "Config Files": "120",
                "Refresh Rate": "60s"
            },
        },
    },
    {
        id: "25",
        type: "serviceNode",
        parentId: "23",
        extent: "parent",
        position: {x: 30, y: 300},
        data: {
            label: "HashiCorp Vault",
            type: "security",
            imageUrl: "https://cdn.prod.website-files.com/5f10ed4c0ebf7221fb5661a5/5f2b83884cdadb53f657dc7d_Hashicorp%20vault_logo.png",
            description: "Secrets & Encryption Key Management",
            status: "idle",
            metrics: {
                "Secrets": "450",
                "Auth Methods": "5",
                "Lease Duration": "24h"
            },
        },
    },
    {
        id: "26",
        type: "serviceNode",
        parentId: "23",
        extent: "parent",
        position: {x: 400, y: 300},
        data: {
            label: "GitLab",
            type: "cicd",
            imageUrl: "https://cdn.prod.website-files.com/5f10ed4c0ebf7221fb5661a5/5f2365efb4280914c34e0b16_Gitlab-png.png",
            description: "Git Repository & CI/CD Platform",
            status: "idle",
            metrics: {
                "Repositories": "28",
                "Pipelines": "3 active",
                "Merge Requests": "12 open"
            },
        },
    },

    // Identity Service
    {
        id: "27",
        position: {x: 3700, y: 360},
        data: {label: "Identity & Access Management"},
        width: 250,
        height: 200,
        type: "labeledGroupNode",
    },
    {
        id: "28",
        type: "serviceNode",
        parentId: "27",
        extent: "parent",
        position: {x: 25, y: 60},
        data: {
            label: "Identity Service",
            type: "identity",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "OAuth2/OIDC Identity Provider",
            status: "idle",
            metrics: {
                "Active Sessions": "2.5K",
                "Auth Rate": "120/min",
                "SSO Providers": "5"
            },
        },
    },

    // Microservices
    {
        id: "29",
        position: {x: 4600, y: 30},
        data: {label: "Core Microservices"},
        width: 400,
        height: 1000,
        type: "labeledGroupNode",
    },
    {
        id: "30",
        type: "edgeLayer",
        parentId: "29",
        extent: "parent",
        position: {x: 40, y: 60},
        data: {
            label: "Service 01",
            type: "microservice",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "User Management & Profile Service",
            status: "idle",
            metrics: {
                "Endpoints": "12",
                "DB Conn": "10/50",
                "Cache Hit": "92%"
            },
        },
    },
    {
        id: "31",
        type: "edgeLayer",
        parentId: "29",
        extent: "parent",
        position: {x: 40, y: 380},
        data: {
            label: "Service 02",
            type: "microservice",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "Order Processing & Management",
            status: "idle",
            metrics: {
                "Orders/min": "45",
                "Processing Time": "120ms",
                "Queue Size": "23"
            },
        },
    },
    {
        id: "32",
        type: "edgeLayer",
        parentId: "29",
        extent: "parent",
        position: {x: 40, y: 680},
        data: {
            label: "Service 02",
            type: "microservice",
            imageUrl: "https://godekdls.github.io/images/springcloud/logo.jpeg",
            description: "Payment Gateway Integration",
            status: "idle",
            metrics: {
                "Transactions": "150/min",
                "Success Rate": "99.2%",
                "Providers": "4"
            },
        },
    },

    // Authentication Status Nodes
    // {
    //     id: "33",
    //     type: "edgeLayer",
    //     position: {x: 4000, y: 150},
    //     data: {
    //         label: "Auth Failed Handler",
    //         type: "auth",
    //         imageUrl: "/icons/auth-failed.svg",
    //         description: "401 Unauthorized Response",
    //         status: "unauthorized",
    //         metrics: {
    //             "Failed Attempts": "45/hour",
    //             "Block Duration": "15min",
    //             "IP Blacklist": "12"
    //         },
    //     },
    // },
    {
        id: "34",
        type: "edgeLayer",
        position: {x: 4000, y: 550},
        data: {
            label: "Auth Success Handler",
            type: "auth",
            imageUrl: "/icons/auth-success.svg",
            description: "Authentication Token Provider",
            status: "authorized",
            metrics: {
                "Token TTL": "1h",
                "Refresh TTL": "7d",
                "Active Tokens": "2.5K"
            },
        },
    },
]


const defaultEdges: Edge[] = [
    {
        id: "e3-8",
        source: "3",
        target: "8",
        label: "HTTP Request",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "smoothstep",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    // {
    //   id: "e6-3",
    //   source: "6",
    //   target: "3",
    //   label: "HTTP Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "response",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    {
        id: "e2-8",
        source: "2",
        target: "8",
        label: "DNS Query",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 1,
            shape: "circle",
            path: "smoothstep",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    // {
    //   id: "e5-2",
    //   source: "5",
    //   target: "2",
    //   label: "DNS Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "response",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    {
        id: "e5-8",
        source: "5",
        target: "8",
        label: "DNS to Firewall",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e6-8",
        source: "6",
        target: "8",
        label: "CDN to Firewall",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    // {
    //   id: "e8-2",
    //   source: "8",
    //   target: "2",
    //   label: "Error Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "error",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    // {
    //   id: "e8-3",
    //   source: "8",
    //   target: "3",
    //   label: "Error Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "error",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    {
        id: "e8-10",
        source: "8",
        target: "10",
        label: "Firewall to Load Balancer",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    // {
    //   id: "e10-3",
    //   source: "10",
    //   target: "3",
    //   label: "Error Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "error",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    // {
    //   id: "e10-2",
    //   source: "10",
    //   target: "2",
    //   label: "Error Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "error",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    {
        id: "e10-12",
        source: "10",
        target: "12",
        label: "Load Balance to Ingress",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e10-13",
        source: "10",
        target: "13",
        label: "Load Balance to Ingress",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e10-14",
        source: "10",
        target: "14",
        label: "Load Balance to Ingress",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e12-16",
        source: "12",
        target: "16",
        label: "Ingress to Internal NLB",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e13-16",
        source: "13",
        target: "16",
        label: "Ingress to Internal NLB",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e14-16",
        source: "14",
        target: "16",
        label: "Ingress to Internal NLB",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    // {
    //   id: "e16-10",
    //   source: "16",
    //   target: "10",
    //   label: "Error Response",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "bottom",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "error",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    {
        id: "e16-18",
        source: "16",
        target: "18",
        label: "Internal NLB to Gateway",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e16-19",
        source: "16",
        target: "19",
        label: "Internal NLB to Gateway",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e16-20",
        source: "16",
        target: "20",
        label: "Internal NLB to Gateway",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e17-22",
        source: "17",
        target: "22",
        label: "Service Discovery",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#ff8a02",
            isAnimating: false,
        },
    },
    {
        id: "e22-17",
        source: "22",
        target: "17",
        label: "Discovery Response",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "top",
        data: {
            duration: 2,
            shape: "package",
            path: "step",
            dashed: true,
            color: "#d60cdb",
            isAnimating: false,
        },
    },
    {
        id: "e24-25",
        source: "24",
        target: "25",
        label: "Config to Vault",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "top",
        data: {
            direction: "alternate",
            duration: 2,
            shape: "package",
            path: "step",
            dashed: true,
            color: "#d60cdb",
            isAnimating: false,
        },
    },
    {
        id: "e24-26",
        source: "24",
        target: "26",
        label: "Config to GitLab",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "top",
        data: {
            direction: "alternate",
            duration: 2,
            shape: "package",
            path: "step",
            dashed: true,
            color: "#d60cdb",
            isAnimating: false,
        },
    },
    {
        id: "e17-24",
        source: "17",
        target: "24",
        label: "Gateway to Config",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "left",
        data: {
            direction: "alternate",
            duration: 2,
            shape: "package",
            path: "step",
            dashed: true,
            color: "#d60cdb",
            isAnimating: false,
        },
    },
    {
        id: "e28-24",
        source: "28",
        target: "24",
        label: "Identity to Config",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "left",
        data: {
            direction: "alternate",
            duration: 2,
            shape: "package",
            path: "step",
            dashed: true,
            color: "#d60cdb",
            isAnimating: false,
        },
    },
    {
        id: "e17-28",
        source: "17",
        target: "28",
        label: "Authentication Request",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "auth",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
    {
        id: "e28-22",
        source: "22",
        target: "28",
        label: "Discovery to Identity",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "left",
        data: {
            direction: "reverse",
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#ff8a02",
            isAnimating: false,
        },
    },
    {
        id: "e29-22",
        source: "22",
        target: "29",
        label: "Discovery to Internal Services",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "top",
        data: {
            direction: "reverse",
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#ff8a02",
            isAnimating: false,
        },
    },
    {
        id: "e29-24",
        source: "29",
        target: "24",
        label: "Internal Services to Config",
        type: "animatedSvgEdge",
        sourceHandle: "bottom",
        targetHandle: "top",
        data: {
            direction: "alternate",
            duration: 2,
            shape: "package",
            path: "step",
            dashed: true,
            color: "#d60cdb",
            isAnimating: false,
        },
    },
    {
        id: "e17-29",
        source: "17",
        target: "29",
        label: "Gateway to Internal Services",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "circle",
            path: "step",
            dashed: true,
            color: "#eae400",
            isAnimating: false,
        },
    },
    // {
    //   id: "e28-33",
    //   source: "28",
    //   target: "33",
    //   label: "Authentication Failed",
    //   type: "animatedSvgEdge",
    //   sourceHandle: "right",
    //   targetHandle: "left",
    //   data: {
    //     duration: 2,
    //     shape: "error",
    //     path: "step",
    //     dashed: true,
    //     color: "#ef4444",
    //     isAnimating: false,
    //   },
    // },
    {
        id: "e28-34",
        source: "28",
        target: "34",
        label: "Authentication Success",
        type: "animatedSvgEdge",
        sourceHandle: "right",
        targetHandle: "left",
        data: {
            duration: 2,
            shape: "auth",
            path: "step",
            dashed: true,
            color: "#10b981",
            isAnimating: false,
        },
    },
]

export default function ReactFlowApp() {
    const [nodes, setNodes, onNodesChange] = useNodesState(defaultNodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(defaultEdges)
    const [isSimulating, setIsSimulating] = useState(false)
    const [currentStep, setCurrentStep] = useState(0)
    const [simulationTimeouts, setSimulationTimeouts] = useState<NodeJS.Timeout[]>([])

    const updateNodeStatus = useCallback(
        (nodeIds: string[], status: "processing" | "active" | "idle" | "error") => {
            setNodes((nds) =>
                nds.map((node) => {
                    if (nodeIds.includes(node.id)) {
                        return {
                            ...node,
                            data: {
                                ...node.data,
                                status,
                            },
                        }
                    }
                    return node
                }),
            )
        },
        [setNodes],
    )

    const getNodeIdsFromEdges = useCallback(
        (edgeIds: string[]) => {
            const nodeIds = new Set<string>()
            edgeIds.forEach((edgeId) => {
                const edge = edges.find((e) => e.id === edgeId)
                if (edge) {
                    nodeIds.add(edge.source)
                    nodeIds.add(edge.target)
                }
            })
            return Array.from(nodeIds)
        },
        [edges],
    )

    const startSimulation = useCallback(() => {
        console.log("[v0] Starting simulation")
        setIsSimulating(true)
        setCurrentStep(0)

        // Reset all nodes to idle status
        setNodes((nds) =>
            nds.map((node) => ({
                ...node,
                data: {
                    ...node.data,
                    status: "idle",
                },
            })),
        )

        // Reset all edges to not animating
        setEdges((eds) =>
            eds.map((edge) => ({
                ...edge,
                data: {
                    ...edge.data,
                    isAnimating: false,
                },
            })),
        )

        const timeouts: NodeJS.Timeout[] = []

        simulationSteps.forEach((step, index) => {
            const timeout = setTimeout(() => {
                console.log(`[v0] Executing step ${index + 1}: ${step.description}`)
                setCurrentStep(index + 1)

                // Update node statuses to processing
                const nodeIds = getNodeIdsFromEdges(step.edgeIds)
                updateNodeStatus(nodeIds, "processing")

                // Start edge animations for this step
                setEdges((eds) =>
                    eds.map((edge) => {
                        if (step.edgeIds.includes(edge.id)) {
                            return {
                                ...edge,
                                data: {
                                    ...edge.data,
                                    isAnimating: true,
                                },
                            }
                        }
                        return edge
                    }),
                )

                // After animation duration, set nodes to active
                setTimeout(() => {
                    updateNodeStatus(nodeIds, "active")
                }, 1000)
            }, step.delay)

            timeouts.push(timeout)
        })

        // Stop simulation after all steps complete
        const finalTimeout = setTimeout(
            () => {
                console.log("[v0] Simulation completed")
                setIsSimulating(false)
                setCurrentStep(0)
            },
            simulationSteps[simulationSteps.length - 1].delay + 3000,
        )

        timeouts.push(finalTimeout)
        setSimulationTimeouts(timeouts)
    }, [setNodes, setEdges, updateNodeStatus, getNodeIdsFromEdges])

    const stopSimulation = useCallback(() => {
        console.log("[v0] Stopping simulation")
        setIsSimulating(false)
        setCurrentStep(0)

        // Clear all timeouts
        simulationTimeouts.forEach(clearTimeout)
        setSimulationTimeouts([])

        // Reset all nodes to idle
        setNodes((nds) =>
            nds.map((node) => ({
                ...node,
                data: {
                    ...node.data,
                    status: "idle",
                },
            })),
        )

        // Stop all edge animations
        setEdges((eds) =>
            eds.map((edge) => ({
                ...edge,
                data: {
                    ...edge.data,
                    isAnimating: false,
                },
            })),
        )
    }, [simulationTimeouts, setNodes, setEdges])

    const resetSimulation = useCallback(() => {
        stopSimulation()
    }, [stopSimulation])

    return (
        <div className="w-screen h-screen relative">
            <div
                className="absolute top-4 left-4 z-10 flex gap-2 bg-background/80 backdrop-blur-sm p-2 rounded-lg border">
                <Button
                    onClick={isSimulating ? stopSimulation : startSimulation}
                    variant={isSimulating ? "destructive" : "default"}
                    size="sm"
                    className="flex items-center gap-2"
                >
                    {isSimulating ? (
                        <>
                            <Pause className="w-4 h-4"/>
                            Stop Simulation
                        </>
                    ) : (
                        <>
                            <Play className="w-4 h-4"/>
                            Play Simulation
                        </>
                    )}
                </Button>
                <Button
                    onClick={resetSimulation}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 bg-transparent"
                >
                    <RotateCcw className="w-4 h-4"/>
                    Reset
                </Button>
            </div>

            {isSimulating && (
                <div className="absolute top-4 right-4 z-10 bg-background/80 backdrop-blur-sm p-3 rounded-lg border">
                    <div className="text-sm font-medium">
                        Step {currentStep} of {simulationSteps.length}
                    </div>
                    {currentStep > 0 && currentStep <= simulationSteps.length && (
                        <div
                            className="text-xs text-muted-foreground mt-1">{simulationSteps[currentStep - 1].description}</div>
                    )}
                </div>
            )}

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                className="bg-background"
            >
                <Background/>
            </ReactFlow>
        </div>
    )
}
