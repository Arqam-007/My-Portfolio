import React, { useState } from 'react';
import {
  Server,
  Cloud,
  Database,
  Globe,
  GitBranch,
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  Boxes,
  Play,
  Pause
} from 'lucide-react';

interface ArchitectureNode {
  id: string;
  label: string;
  role: string;
  tech: string;
  icon: any;
  color: string;
  description: string;
}

const SYSTEM_NODES: ArchitectureNode[] = [
  {
    id: 'client',
    label: 'User & Client App',
    role: 'Presentation Layer',
    tech: 'React / Next.js / React Native',
    icon: Globe,
    color: '#38bdf8',
    description: 'Responsive web applications and mobile apps delivering sub-second interactive user experiences with offline caching.'
  },
  {
    id: 'gateway',
    label: 'Edge & API Gateway',
    role: 'Traffic & Security',
    tech: 'Nginx / Cloudflare / SSL / Rate-Limiter',
    icon: ShieldCheck,
    color: '#818cf8',
    description: 'Reverse proxy handling DDoS mitigation, SSL termination, JWT authorization tokens, and request routing.'
  },
  {
    id: 'backend',
    label: 'Microservices & APIs',
    role: 'Core Business Logic',
    tech: 'Node.js / NestJS / FastAPI / WebSockets',
    icon: Server,
    color: '#6366f1',
    description: 'Scalable stateless services processing domain workflows, payment escrow, real-time events, and async queues.'
  },
  {
    id: 'db',
    label: 'Data & Cache Tier',
    role: 'Persistence Engine',
    tech: 'PostgreSQL / MongoDB / Redis',
    icon: Database,
    color: '#10b981',
    description: 'ACID transactional databases with in-memory Redis caching for ultra-low latency query execution.'
  },
  {
    id: 'cloud',
    label: 'Cloud Infrastructure',
    role: 'Hosting & Scaling',
    tech: 'AWS / Docker / Kubernetes',
    icon: Cloud,
    color: '#f59e0b',
    description: 'Multi-AZ cloud VPC clusters with automated auto-scaling groups, health check probes, and continuous backups.'
  }
];

const DEVOPS_NODES: ArchitectureNode[] = [
  {
    id: 'git',
    label: 'Source Versioning',
    role: 'Git Version Control',
    tech: 'GitHub / GitLab / Branch Protections',
    icon: GitBranch,
    color: '#f43f5e',
    description: 'Trunk-based development with branch rule protections, automated code linting, and semantic PR reviews.'
  },
  {
    id: 'cicd',
    label: 'Automated CI/CD',
    role: 'Build & Test Automation',
    tech: 'GitHub Actions / Unit & E2E Tests',
    icon: Cpu,
    color: '#a855f7',
    description: 'Automated test suites executing linting, TypeScript verification, security vulnerability scans, and artifact bundling.'
  },
  {
    id: 'docker',
    label: 'Containerization',
    role: 'Immutable Packaging',
    tech: 'Docker / Multi-Stage Builds',
    icon: Boxes,
    color: '#06b6d4',
    description: 'Lightweight multi-stage container images guaranteeing consistent zero-drift environments from local to production.'
  },
  {
    id: 'k8s',
    label: 'Cluster Orchestration',
    role: 'Container Management',
    tech: 'Kubernetes / Helm / Pod Autoscaling',
    icon: Layers,
    color: '#3b82f6',
    description: 'Self-healing pod deployments, rolling zero-downtime updates, ingress routing, and service mesh management.'
  },
  {
    id: 'prod',
    label: 'Production Observability',
    role: 'Telemetry & Monitoring',
    tech: 'Prometheus / Grafana / CloudWatch',
    icon: ShieldCheck,
    color: '#10b981',
    description: 'Real-time metrics, error tracking, structured log aggregation, and automated alerting channels.'
  }
];

export const ArchitectureViz: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'system' | 'devops'>('system');
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode>(SYSTEM_NODES[0]);
  const [isPlaying, setIsPlaying] = useState(true);

  const currentNodes = activeTab === 'system' ? SYSTEM_NODES : DEVOPS_NODES;

  return (
    <section id="architecture" className="py-24 relative border-t border-white/[0.06] bg-[#090a0f] overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Full-Stack & Cloud Mastery</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              3D Architecture & DevOps Engine
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            I don't just build client interfaces — I architect resilient distributed systems, secure data pipelines, and production cloud infrastructure.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-1.5 p-1.5 bg-white/[0.03] border border-white/10 rounded-xl">
            <button
              onClick={() => {
                setActiveTab('system');
                setSelectedNode(SYSTEM_NODES[0]);
              }}
              className={`px-4 py-2 text-xs font-mono font-medium rounded-lg transition-all ${
                activeTab === 'system'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              01. System Dataflow Architecture
            </button>
            <button
              onClick={() => {
                setActiveTab('devops');
                setSelectedNode(DEVOPS_NODES[0]);
              }}
              className={`px-4 py-2 text-xs font-mono font-medium rounded-lg transition-all ${
                activeTab === 'devops'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              02. DevOps & CI/CD Pipeline
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-indigo-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isPlaying ? 'Pause Packet Flow' : 'Stream Packets'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Architecture Flow Board */}
        <div className="relative p-6 sm:p-10 rounded-3xl bg-[#0c0e15] border border-white/10 shadow-2xl overflow-hidden mb-8">
          {/* Connecting Circuit Trace line */}
          <div className="hidden lg:block absolute top-[94px] left-12 right-12 h-1 bg-white/10 z-0">
            {/* Animated Traveling Data Packet */}
            {isPlaying && (
              <div className="w-16 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-cyan-300 rounded-full animate-[pulse_1.5s_ease-in-out_infinite] shadow-[0_0_12px_rgba(99,102,241,0.8)]" />
            )}
          </div>

          {/* Nodes Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
            {currentNodes.map((node, i) => {
              const Icon = node.icon;
              const isSelected = selectedNode?.id === node.id;

              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`cursor-pointer p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-500/20 scale-[1.03]'
                      : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div>
                    {/* Node Header Icon */}
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-transform"
                        style={{
                          backgroundColor: `${node.color}15`,
                          borderColor: `${node.color}40`,
                          borderWidth: '1px',
                          color: node.color
                        }}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-zinc-500">
                        STEP 0{i + 1}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white mb-1">{node.label}</h3>
                    <div className="text-[11px] font-mono text-indigo-400 mb-2">{node.role}</div>
                  </div>

                  <div className="pt-3 border-t border-white/5 text-[11px] font-mono text-zinc-400">
                    {node.tech}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Node Detailed Architecture Inspector */}
        {selectedNode && (
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0e111a] border border-white/10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedNode.color }} />
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                  {selectedNode.role} Breakdown
                </span>
              </div>
              <h4 className="text-xl font-bold font-display text-white">{selectedNode.label}</h4>
              <p className="text-sm text-zinc-300 leading-relaxed">{selectedNode.description}</p>
              <div className="text-xs font-mono text-indigo-300 pt-1">
                Technology Stack: {selectedNode.tech}
              </div>
            </div>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg transition-colors shrink-0"
            >
              <span>Discuss Architecture</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
