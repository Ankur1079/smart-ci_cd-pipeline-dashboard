/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log("Gemini API client initialized successfully on server.");
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Using simulation fallbacks.");
}

const app = express();
const PORT = 3000;

app.use(express.json());

// IN-MEMORY SIMULATION STATE
let serverNodes = [
  { id: 'node-aws-1', name: 'AWS-EC2-prod-api-1', type: 'ec2', status: 'healthy', cpu: 45, ram: 62, network: 12.4, disk: 54, ip: '10.0.1.4', region: 'us-east-1' },
  { id: 'node-aws-2', name: 'AWS-EC2-prod-api-2', type: 'ec2', status: 'healthy', cpu: 38, ram: 59, network: 11.2, disk: 51, ip: '10.0.1.5', region: 'us-east-1' },
  { id: 'node-aws-3', name: 'AWS-EC2-prod-worker', type: 'ec2', status: 'healthy', cpu: 74, ram: 81, network: 4.8, disk: 68, ip: '10.0.1.100', region: 'us-east-1' },
  { id: 'node-k8s-1', name: 'k8s-pod-auth-service-xyz', type: 'k8s-pod', status: 'healthy', cpu: 12, ram: 28, network: 1.5, disk: 15, ip: '192.168.12.3', region: 'us-east-1 (k8s-cluster)' },
  { id: 'node-k8s-2', name: 'k8s-pod-payment-service-abc', type: 'k8s-pod', status: 'healthy', cpu: 22, ram: 44, network: 3.1, disk: 18, ip: '192.168.12.8', region: 'us-east-1 (k8s-cluster)' },
  { id: 'node-k8s-3', name: 'k8s-pod-inventory-service-123', type: 'k8s-pod', status: 'healthy', cpu: 55, ram: 78, network: 8.9, disk: 32, ip: '192.168.14.15', region: 'us-east-1 (k8s-cluster)' },
  { id: 'node-rds-1', name: 'AWS-RDS-postgres-primary', type: 'rds', status: 'healthy', cpu: 28, ram: 55, network: 24.1, disk: 42, ip: '10.0.2.10', region: 'us-east-1' },
  { id: 'node-redis-1', name: 'AWS-ElastiCache-redis-cache', type: 'redis', status: 'healthy', cpu: 15, ram: 35, network: 18.5, disk: 10, ip: '10.0.2.20', region: 'us-east-1' },
];

let costItems = [
  { id: 'cost-1', resourceName: 'AWS-EC2-prod-worker (t3.xlarge)', serviceType: 'AWS EC2', monthlyCost: 146.00, cpuUtilization: 14, ramUtilization: 22, status: 'underutilized' },
  { id: 'cost-2', resourceName: 'AWS-EC2-prod-api-1 (t3.medium)', serviceType: 'AWS EC2', monthlyCost: 36.50, cpuUtilization: 42, ramUtilization: 60, status: 'optimized' },
  { id: 'cost-3', resourceName: 'AWS-EC2-prod-api-2 (t3.medium)', serviceType: 'AWS EC2', monthlyCost: 36.50, cpuUtilization: 38, ramUtilization: 58, status: 'optimized' },
  { id: 'cost-4', resourceName: 'AWS-RDS-postgres-primary (db.m5.2xlarge)', serviceType: 'AWS RDS', monthlyCost: 730.00, cpuUtilization: 8, ramUtilization: 12, status: 'underutilized' },
  { id: 'cost-5', resourceName: 'AWS-ElastiCache-redis-cache (cache.r5.large)', serviceType: 'AWS Redis', monthlyCost: 120.00, cpuUtilization: 4, ramUtilization: 8, status: 'underutilized' },
  { id: 'cost-6', resourceName: 'AWS-S3-backups-archive', serviceType: 'AWS S3', monthlyCost: 85.00, cpuUtilization: 0, ramUtilization: 0, status: 'idle' },
];

// Helper to update server metrics slightly (simulate live monitoring)
const updateSimulationMetrics = () => {
  serverNodes = serverNodes.map(node => {
    // Skip updating stopped nodes
    if (node.status === 'stopped') return node;

    // Standard noise
    let cpuChange = (Math.random() - 0.5) * 6;
    let ramChange = (Math.random() - 0.5) * 3;
    let netChange = (Math.random() - 0.5) * 2;

    let newCpu = Math.max(5, Math.min(95, node.cpu + cpuChange));
    let newRam = Math.max(10, Math.min(98, node.ram + ramChange));
    let newNet = Math.max(0.1, Math.min(50, node.network + netChange));

    // If node has high load, push metrics high
    if (node.status === 'unhealthy') {
      newCpu = Math.max(90, Math.min(99, node.cpu + Math.random() * 2));
      newRam = Math.max(92, Math.min(99, node.ram + Math.random() * 1));
    }

    return {
      ...node,
      cpu: parseFloat(newCpu.toFixed(1)),
      ram: parseFloat(newRam.toFixed(1)),
      network: parseFloat(newNet.toFixed(1)),
    };
  });
};

// Periodic metric updates
setInterval(updateSimulationMetrics, 4000);

// API: Get live metrics
app.get('/api/metrics', (req, res) => {
  res.json({
    timestamp: new Date().toISOString(),
    nodes: serverNodes,
  });
});

// API: Trigger Load Spike on a server
app.post('/api/metrics/trigger-spike', (req, res) => {
  const { nodeId } = req.body;
  const node = serverNodes.find(n => n.id === nodeId);
  if (node) {
    node.status = 'unhealthy';
    node.cpu = 96.8;
    node.ram = 94.2;
    node.network = 44.5;
    res.json({ success: true, message: `Triggered heavy load spike on ${node.name}`, node });
  } else {
    res.status(404).json({ success: false, message: 'Node not found' });
  }
});

// API: Recover Node to healthy state
app.post('/api/metrics/recover', (req, res) => {
  const { nodeId } = req.body;
  const node = serverNodes.find(n => n.id === nodeId);
  if (node) {
    node.status = 'healthy';
    node.cpu = 25.0;
    node.ram = 45.0;
    node.network = 5.0;
    res.json({ success: true, message: `Recovered ${node.name} successfully`, node });
  } else {
    res.status(404).json({ success: false, message: 'Node not found' });
  }
});

// API: AI Log Diagnostic Endpoint (uses Gemini)
app.post('/api/diagnose', async (req, res) => {
  const { logs, serviceName } = req.body;

  if (!logs || logs.trim().length === 0) {
    return res.status(400).json({ error: 'Log content is required for diagnosis' });
  }

  const prompt = `You are a Principal Cloud DevOps Engineer. Diagnose this log stream from the service "${serviceName || 'Unknown'}".
Identify the root cause of the issue, explain what is failing, provide exact shell commands to fix the issue (such as kubectl, docker, systemctl, postgresql, redis-cli, or aws commands), and suggest prevention steps.

Log Content:
${logs}

You MUST return a JSON response adhering EXACTLY to this schema:
{
  "explanation": "High level clear explanation of what is going wrong.",
  "rootCause": "Direct root cause identifying the failure point.",
  "suggestedCommands": ["command1", "command2"],
  "preventionSteps": ["step1", "step2"],
  "impactSeverity": "HIGH" | "MEDIUM" | "LOW"
}`;

  if (!ai) {
    // Fallback simulation when Gemini is not configured
    console.log("No Gemini API client configured, running simulated diagnostic.");
    return res.json(getSimulatedDiagnostic(logs));
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING, description: 'Clear narrative explanation of the log anomaly' },
            rootCause: { type: Type.STRING, description: 'The fundamental root cause of the error' },
            suggestedCommands: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Terminal CLI commands for diagnosing or resolving the issue'
            },
            preventionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Engineering practices or configurations to prevent future occurrences'
            },
            impactSeverity: {
              type: Type.STRING,
              description: 'The operational severity level',
              enum: ['HIGH', 'MEDIUM', 'LOW']
            }
          },
          required: ['explanation', 'rootCause', 'suggestedCommands', 'preventionSteps', 'impactSeverity']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response text from Gemini API");
    }
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Log Diagnosis Error:", error);
    res.status(500).json({
      error: "AI Diagnosis failed",
      details: error.message,
      fallback: getSimulatedDiagnostic(logs)
    });
  }
});

// API: Security Audit (uses Gemini)
app.post('/api/security-scan', async (req, res) => {
  const { currentConfig } = req.body;

  const prompt = `You are a Cybersecurity DevOps specialist. Review the following simulated cloud infrastructure findings and generate a professional security vulnerabilities report.
Analyze these issues, assign CVE/industry categories, specify severity, and provide a clear remediation patch or configuration.

Infrastructure State:
${JSON.stringify(currentConfig || serverNodes, null, 2)}

You MUST return a JSON response containing an array of security issues adhering EXACTLY to this schema:
{
  "issues": [
    {
      "id": "sec-xxx",
      "title": "Title of vulnerability",
      "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
      "category": "IAM" | "Vulnerability" | "Network" | "Configuration",
      "resource": "Name of the resource affected",
      "description": "Clear description of the risk",
      "remediation": "Detailed step-by-step resolution or configuration file block"
    }
  ]
}`;

  if (!ai) {
    console.log("No Gemini API client configured, running simulated security scan.");
    return res.json({ issues: getSimulatedSecurityIssues() });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] },
                  category: { type: Type.STRING, enum: ['IAM', 'Vulnerability', 'Network', 'Configuration'] },
                  resource: { type: Type.STRING },
                  description: { type: Type.STRING },
                  remediation: { type: Type.STRING }
                },
                required: ['id', 'title', 'severity', 'category', 'resource', 'description', 'remediation']
              }
            }
          },
          required: ['issues']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Security Audit Error:", error);
    res.status(500).json({
      error: "AI Security scan failed",
      details: error.message,
      fallback: { issues: getSimulatedSecurityIssues() }
    });
  }
});

// API: Cost Optimization (uses Gemini)
app.post('/api/cost-optimize', async (req, res) => {
  const prompt = `You are an AWS/Kubernetes Cost Optimization Specialist (FinOps). Review these current cloud resources and their CPU/RAM metrics:
${JSON.stringify(costItems, null, 2)}

Provide structured, actionable cloud size optimization suggestions, calculate estimated monthly savings, and formulate a high-level summary.

You MUST return a JSON response adhering EXACTLY to this schema:
{
  "summary": "FinOps overall executive summary of waste and saving opportunities.",
  "totalCurrentSpend": 1105.00,
  "totalPotentialSavings": 340.50,
  "recommendations": [
    {
      "id": "cost-xxx",
      "resourceName": "Name of resource",
      "serviceType": "AWS EC2" | "AWS RDS" | "AWS Redis" | "AWS S3" | "K8s Node",
      "monthlyCost": 120.00,
      "potentialSavings": 45.00,
      "cpuUtilization": 4,
      "ramUtilization": 8,
      "status": "underutilized" | "idle",
      "recommendation": "Step-by-step action (e.g. downsize instances, delete volume)"
    }
  ]
}`;

  if (!ai) {
    console.log("No Gemini API client configured, running simulated cost analysis.");
    return res.json(getSimulatedCostReport());
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            totalCurrentSpend: { type: Type.NUMBER },
            totalPotentialSavings: { type: Type.NUMBER },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  resourceName: { type: Type.STRING },
                  serviceType: { type: Type.STRING },
                  monthlyCost: { type: Type.NUMBER },
                  potentialSavings: { type: Type.NUMBER },
                  cpuUtilization: { type: Type.NUMBER },
                  ramUtilization: { type: Type.NUMBER },
                  status: { type: Type.STRING, enum: ['optimized', 'underutilized', 'idle'] },
                  recommendation: { type: Type.STRING }
                },
                required: ['id', 'resourceName', 'serviceType', 'monthlyCost', 'potentialSavings', 'cpuUtilization', 'ramUtilization', 'status', 'recommendation']
              }
            }
          },
          required: ['summary', 'totalCurrentSpend', 'totalPotentialSavings', 'recommendations']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Cost Optimization Error:", error);
    res.status(500).json({
      error: "AI Cost Analysis failed",
      details: error.message,
      fallback: getSimulatedCostReport()
    });
  }
});


// FALLBACK SIMULATIONS
function getSimulatedDiagnostic(logs: string) {
  const isPostgres = logs.toLowerCase().includes('postgres') || logs.toLowerCase().includes('db') || logs.toLowerCase().includes('connection refused');
  const isOom = logs.toLowerCase().includes('oom') || logs.toLowerCase().includes('kill') || logs.toLowerCase().includes('memory');
  const isK8s = logs.toLowerCase().includes('pod') || logs.toLowerCase().includes('probe') || logs.toLowerCase().includes('crash');

  if (isPostgres) {
    return {
      explanation: "The application service is unable to connect to the PostgreSQL database cluster. It is receiving 'connection refused' errors, indicating PostgreSQL is either down, or blockaded by a security firewall.",
      rootCause: "PostgreSQL Database Service is offline on the target node due to an active load spike, or the subnet security group is blocking port 5432 ingress.",
      suggestedCommands: [
        "kubectl exec -it app-pod -- pg_isready -h db-postgres -p 5432",
        "aws ec2 describe-security-groups --filters Name=group-id,Values=sg-012345abcdef",
        "kubectl logs -n database statefulset/postgres-db --tail=100"
      ],
      preventionSteps: [
        "Implement circuit breakers in the API application layer to catch and queue query retries.",
        "Set up persistent database connection pooling (e.g. pgBouncer).",
        "Enable database multi-AZ failovers."
      ],
      impactSeverity: "HIGH"
    };
  } else if (isOom) {
    return {
      explanation: "The Node.js/Python microservice container was terminated by the Linux Kernel Out Of Memory (OOM) killer. It exceeded its hard Docker runtime memory limit of 512MB during heavy log stream parsing.",
      rootCause: "Memory Leak in the background batch process, combined with insufficient Kubernetes container memory limits configured in deployment.yaml.",
      suggestedCommands: [
        "kubectl top pods -n production",
        "kubectl describe pod auth-service-xyz",
        "docker stats auth-service-container"
      ],
      preventionSteps: [
        "Increase container memory limit from 512Mi to 1Gi in deployment.yaml templates.",
        "Add memory profiling utilities to trace leak vectors in Node.js event loops.",
        "Set heap limit flags to safely trigger garbage collection before kernel interception."
      ],
      impactSeverity: "HIGH"
    };
  } else if (isK8s) {
    return {
      explanation: "Kubernetes pod is failing its live and readiness probes. The container is responding with HTTP 500 status codes, preventing ingress routers from directing HTTP web traffic to this node.",
      rootCause: "A bad environment variable configuration injection (missing DB password key) caused the app boot initialization sequence to crash.",
      suggestedCommands: [
        "kubectl get pods -n ingress",
        "kubectl describe pod/payment-service-abc",
        "kubectl logs payment-service-abc --previous"
      ],
      preventionSteps: [
        "Integrate ConfigMap/Secrets validators in Helm pre-install hooks.",
        "Configure rolling updates with a conservative maxUnavailable rate of 10%.",
        "Use local staging validation testing before publishing production manifests."
      ],
      impactSeverity: "MEDIUM"
    };
  } else {
    return {
      explanation: "General server or microservice anomaly detected. The process has experienced some unhandled exceptions during execution, leading to intermittent latency overhead.",
      rootCause: "Intermittent thread starvation or database locks due to non-optimized network connections during concurrent traffic peaks.",
      suggestedCommands: [
        "curl -I http://localhost:3000/api/health",
        "journalctl -u docker -n 100 --no-pager",
        "df -h"
      ],
      preventionSteps: [
        "Define strict timeout limits on all external integration API calls.",
        "Implement standard API rate limiting headers to shape traffic spikes.",
        "Configure horizontal pod autoscalers to trigger node spawns at 80% CPU."
      ],
      impactSeverity: "MEDIUM"
    };
  }
}

function getSimulatedSecurityIssues() {
  return [
    {
      id: "sec-001",
      title: "AWS Security Group Port 22 Open to Anywhere",
      severity: "CRITICAL",
      category: "Network",
      resource: "sg-012345abcdef (AWS-EC2-prod-worker-sg)",
      description: "Port 22 (SSH) is wide open to the public internet (0.0.0.0/0), exposing the production terminal node to unauthorized brute-force and remote exploit attacks.",
      remediation: "Configure the security group rules to restrict ingress on port 22. Restrict access exclusively to your corporate VPN CIDR or utilize AWS Systems Manager Session Manager (SSM) for tunnel-less secure console connections instead."
    },
    {
      id: "sec-002",
      title: "Container Running as Root User",
      severity: "HIGH",
      category: "Configuration",
      resource: "k8s-pod-auth-service-xyz",
      description: "The container process runs under the administrative root context. If a remote code execution vulnerability occurs, attackers gain complete host access.",
      remediation: "Add a securityContext block in deployment.yaml:\n```yaml\nspec:\n  securityContext:\n    runAsNonRoot: true\n    runAsUser: 10001\n```"
    },
    {
      id: "sec-003",
      title: "Outdated Redis Version Vulnerability",
      severity: "MEDIUM",
      category: "Vulnerability",
      resource: "AWS-ElastiCache-redis-cache",
      description: "Active instance is running Redis 5.0.6, which contains known moderate CVE vulnerability CVE-2021-32626 allowing memory heap overflow crashes.",
      remediation: "Schedule an AWS ElastiCache upgrade window to update the cluster to Redis engine version 6.2.x or above."
    },
    {
      id: "sec-004",
      title: "AWS IAM Policy Wildcard Privilege Escalation",
      severity: "HIGH",
      category: "IAM",
      resource: "IAM-Role-DevOps-Deployer",
      description: "Role contains excessive administrative permissions with wildcard target: \"Action\": \"*\" for AWS S3 and IAM, allowing arbitrary credentials harvesting.",
      remediation: "Apply the principle of least privilege. Narrow the policy block strictly to s3:PutObject and IAM policy attachment actions restricted to specific service resource ARNs."
    }
  ];
}

function getSimulatedCostReport() {
  return {
    summary: "Your infrastructure is leaking approximately $386.50/month in idle allocations. Over-provisioned AWS RDS and oversized EC2 dev workers are the chief waste drivers. Rightsizing according to the plan below will yield 34.9% billing reductions without sacrificing performance benchmarks.",
    totalCurrentSpend: 1105.00,
    totalPotentialSavings: 386.50,
    recommendations: [
      {
        id: "cost-1",
        resourceName: "AWS-EC2-prod-worker (t3.xlarge)",
        serviceType: "AWS EC2",
        monthlyCost: 146.00,
        potentialSavings: 73.00,
        cpuUtilization: 14,
        ramUtilization: 22,
        status: "underutilized",
        recommendation: "Downsize the instance type from t3.xlarge to t3.large. CPU utilization is consistently below 15% and RAM allocation fits easily within the 8GB threshold, immediately shaving 50% off this billing component."
      },
      {
        id: "cost-4",
        resourceName: "AWS-RDS-postgres-primary (db.m5.2xlarge)",
        serviceType: "AWS RDS",
        monthlyCost: 730.00,
        potentialSavings: 182.50,
        cpuUtilization: 8,
        ramUtilization: 12,
        status: "underutilized",
        recommendation: "Rightsize from db.m5.2xlarge to db.m5.xlarge. Compute metrics average single digits. Moving one tier down reduces RAM allocation safely while yielding $182.50/month in back-pocket cloud savings."
      },
      {
        id: "cost-5",
        resourceName: "AWS-ElastiCache-redis-cache (cache.r5.large)",
        serviceType: "AWS Redis",
        monthlyCost: 120.00,
        potentialSavings: 60.00,
        cpuUtilization: 4,
        ramUtilization: 8,
        status: "underutilized",
        recommendation: "Replace the large r5 node with a cost-efficient cache.t3.medium node. Redis memory footprints are under 400MB, making the expensive high-memory instance tier highly wasteful."
      },
      {
        id: "cost-6",
        resourceName: "AWS-S3-backups-archive",
        serviceType: "AWS S3",
        monthlyCost: 85.00,
        potentialSavings: 71.00,
        cpuUtilization: 0,
        ramUtilization: 0,
        status: "idle",
        recommendation: "Configure S3 Lifecycle Policies to automatically transition data logs older than 14 days to S3 Glacier Deep Archive ($0.00099/GB) to cut active hot-storage billing by 83%."
      }
    ]
  };
}


// VITE DEVELOPMENT MIDDLEWARE SETUP OR PRODUCTION STATIC FILE SERVING
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving compiled static files in production.");
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI DevOps Monitor Server running on http://localhost:${PORT}`);
  });
}

startServer();
