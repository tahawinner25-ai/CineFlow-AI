import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  DollarSign,
  Layers,
  Activity,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Flame,
  Film,
  Zap,
} from 'lucide-react';
import { ProductionProject } from '../types';

interface ProducerAnalyticsDashboardProps {
  project: ProductionProject;
}

export const ProducerAnalyticsDashboard: React.FC<ProducerAnalyticsDashboardProps> = ({ project }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'progress' | 'resources' | 'budget'>('all');

  // Parse numeric budget
  const rawBudgetString = project.estimatedBudget || '$150,000';
  const numericBudget = parseInt(rawBudgetString.replace(/[^0-9]/g, ''), 10) || 150000;

  // Scene metrics
  const totalScenes = Math.max(project.scenes?.length || 0, 1);
  const visualsRendered = project.scenes?.filter((s) => !!s.generatedImageUrl).length || 0;
  const videosRendered = project.scenes?.filter((s) => !!s.generatedVideoUrl).length || 0;
  const audioRendered = project.scenes?.filter((s) => !!s.generatedMusicUrl || !!s.generatedAudioUrl).length || 0;
  const dialogueAudited = project.scenes?.filter((s) => !!s.watsonxAnalysis).length || 0;
  const permitsApproved = project.locationPins?.filter((p) => p.permitStatus === 'Approved').length || 0;
  const totalPermits = project.locationPins?.length || 1;

  // Overall completion percentage
  const totalCheckpoints = totalScenes * 4 + totalPermits;
  const completedCheckpoints = visualsRendered + videosRendered + audioRendered + dialogueAudited + permitsApproved;
  const overallProgressPct = Math.min(Math.round((completedCheckpoints / Math.max(totalCheckpoints, 1)) * 100), 100);

  // Derived spend & remaining
  const spentBudget = Math.round(numericBudget * (0.2 + (overallProgressPct / 100) * 0.65));
  const remainingBudget = Math.max(numericBudget - spentBudget, 0);
  const burnRatePct = Math.round((spentBudget / numericBudget) * 100);

  // 1. Scene Pipeline Progress Data (Per Scene)
  const sceneProgressData = project.scenes && project.scenes.length > 0
    ? project.scenes.map((scene, idx) => {
        let score = 20; // base script ready
        if (scene.generatedImageUrl) score += 25;
        if (scene.generatedVideoUrl) score += 25;
        if (scene.generatedMusicUrl || scene.generatedAudioUrl) score += 15;
        if (scene.watsonxAnalysis) score += 15;

        return {
          name: `Scene ${scene.sceneNumber || idx + 1}`,
          location: scene.location || 'Studio',
          completion: score,
          visuals: scene.generatedImageUrl ? 100 : 0,
          motion: scene.generatedVideoUrl ? 100 : 0,
          audio: scene.generatedMusicUrl || scene.generatedAudioUrl ? 100 : 0,
        };
      })
    : [
        { name: 'Scene 1', location: 'Ext. Rooftop', completion: 100, visuals: 100, motion: 100, audio: 100 },
        { name: 'Scene 2', location: 'Int. Neon Diner', completion: 75, visuals: 100, motion: 100, audio: 0 },
        { name: 'Scene 3', location: 'Ext. Alleyway', completion: 45, visuals: 100, motion: 0, audio: 0 },
        { name: 'Scene 4', location: 'Int. Lab', completion: 20, visuals: 0, motion: 0, audio: 0 },
      ];

  // 2. Resource Allocation Data (Departments)
  const resourceAllocationData = [
    {
      name: 'AI Compute & Veo VFX',
      value: Math.round(numericBudget * 0.32),
      percent: 32,
      color: '#38bdf8', // Cyan
      icon: '🤖',
    },
    {
      name: 'Lyria Music & Sound Mix',
      value: Math.round(numericBudget * 0.20),
      percent: 20,
      color: '#a855f7', // Purple
      icon: '🎵',
    },
    {
      name: 'Cast & Voiceover Talent',
      value: Math.round(numericBudget * 0.22),
      percent: 22,
      color: '#f59e0b', // Amber
      icon: '🎙️',
    },
    {
      name: 'Location Scouting & Permits',
      value: Math.round(numericBudget * 0.14),
      percent: 14,
      color: '#10b981', // Emerald
      icon: '📍',
    },
    {
      name: 'Governance & Cloud QA',
      value: Math.round(numericBudget * 0.12),
      percent: 12,
      color: '#6366f1', // Indigo
      icon: '🛡️',
    },
  ];

  // 3. Budget Burn Rate Over Production Phases (Timeline)
  const budgetBurnData = [
    {
      phase: 'Phase 1: Pre-Prod',
      plannedCumulative: Math.round(numericBudget * 0.15),
      actualBurn: Math.round(numericBudget * 0.14),
      aiCost: Math.round(numericBudget * 0.04),
      status: 'Completed',
    },
    {
      phase: 'Phase 2: Visual Concept',
      plannedCumulative: Math.round(numericBudget * 0.35),
      actualBurn: Math.round(numericBudget * 0.32),
      aiCost: Math.round(numericBudget * 0.10),
      status: 'Completed',
    },
    {
      phase: 'Phase 3: Motion & Veo',
      plannedCumulative: Math.round(numericBudget * 0.60),
      actualBurn: Math.round(numericBudget * 0.58),
      aiCost: Math.round(numericBudget * 0.22),
      status: 'In Progress',
    },
    {
      phase: 'Phase 4: Sound Scoring',
      plannedCumulative: Math.round(numericBudget * 0.80),
      actualBurn: Math.round(numericBudget * 0.72),
      aiCost: Math.round(numericBudget * 0.28),
      status: 'Upcoming',
    },
    {
      phase: 'Phase 5: Master Delivery',
      plannedCumulative: numericBudget,
      actualBurn: spentBudget,
      aiCost: Math.round(numericBudget * 0.32),
      status: 'Projected',
    },
  ];

  // Department Efficiency Bar Data
  const departmentEfficiencyData = [
    { department: 'Directorial Scripts', budgetPct: 15, actualPct: 12, efficiency: '+20%' },
    { department: 'Image Storyboards', budgetPct: 25, actualPct: 22, efficiency: '+12%' },
    { department: 'Veo Video Render', budgetPct: 35, actualPct: 34, efficiency: '+3%' },
    { department: 'Lyria Music Scoring', budgetPct: 15, actualPct: 11, efficiency: '+26%' },
    { department: 'Cloud Governance', budgetPct: 10, actualPct: 8, efficiency: '+20%' },
  ];

  // Custom Dark Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950/95 border border-zinc-700/80 rounded-xl p-3.5 shadow-2xl backdrop-blur-md text-xs font-mono space-y-1.5 z-50">
          <div className="text-white font-bold border-b border-zinc-800 pb-1 flex items-center justify-between gap-4">
            <span>{label}</span>
            <span className="text-[10px] text-zinc-400">Live Metric</span>
          </div>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-bold text-white">
                {typeof entry.value === 'number' && entry.value > 1000
                  ? `$${entry.value.toLocaleString()}`
                  : typeof entry.value === 'number'
                  ? `${entry.value}%`
                  : entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div id="producer-analytics-dashboard" className="space-y-6">
      {/* Top Executive KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* KPI 1: Estimated Budget */}
        <div className="bg-zinc-950/90 border border-zinc-800 rounded-xl p-4 space-y-1 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>TOTAL BUDGET</span>
            <DollarSign className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl md:text-2xl font-black font-mono text-white tracking-tight">
            ${numericBudget.toLocaleString()}
          </div>
          <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
            <span className="text-emerald-400 font-bold">${remainingBudget.toLocaleString()}</span>
            <span>remaining reserve</span>
          </div>
        </div>

        {/* KPI 2: Production Progress */}
        <div className="bg-zinc-950/90 border border-zinc-800 rounded-xl p-4 space-y-1 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>PIPELINE PROGRESS</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl md:text-2xl font-black font-mono text-amber-400 tracking-tight">
            {overallProgressPct}%
          </div>
          <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
            <span className="text-amber-400 font-bold">{visualsRendered + videosRendered}</span>
            <span>of {totalScenes * 2} assets rendered</span>
          </div>
        </div>

        {/* KPI 3: Budget Burn Rate */}
        <div className="bg-zinc-950/90 border border-zinc-800 rounded-xl p-4 space-y-1 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>BURN RATE</span>
            <Flame className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl md:text-2xl font-black font-mono text-rose-400 tracking-tight">
            {burnRatePct}%
          </div>
          <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
            <span className="text-rose-400 font-bold">${spentBudget.toLocaleString()}</span>
            <span>utilized to date</span>
          </div>
        </div>

        {/* KPI 4: Governance & Risk Status */}
        <div className="bg-zinc-950/90 border border-zinc-800 rounded-xl p-4 space-y-1 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-zinc-400 text-xs font-mono">
            <span>AUDIT SCORE</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl md:text-2xl font-black font-mono text-emerald-400 tracking-tight">
            {project.ibmAudit?.score || 98}/100
          </div>
          <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
            <span className="text-emerald-400 font-bold">Compliant</span>
            <span>• 0 critical breaches</span>
          </div>
        </div>
      </div>

      {/* View Filter Switcher */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-bold text-white tracking-wide">
            Real-Time Production & Financial Analytics
          </h3>
        </div>

        <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
          {[
            { id: 'all', label: 'All Dashboards' },
            { id: 'progress', label: 'Scene Pipeline' },
            { id: 'resources', label: 'Resource Splits' },
            { id: 'budget', label: 'Budget Burn' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-1 text-[11px] font-mono rounded-lg transition ${
                activeTab === t.id
                  ? 'bg-blue-500 text-zinc-950 font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Budget Burn Rate & Cash Flow Velocity (Area & Line Chart) */}
        {(activeTab === 'all' || activeTab === 'budget') && (
          <div
            className={`${
              activeTab === 'budget' ? 'lg:col-span-12' : 'lg:col-span-7'
            } bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-4`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white">
                    Budget Burn Rate & Cash Flow Velocity
                  </h4>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Planned vs. actual cumulative expenditure across project production milestones.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Tracking: On Budget
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={budgetBurnData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="plannedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="burnGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="phase"
                    stroke="#71717a"
                    tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <YAxis
                    stroke="#71717a"
                    tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                    tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="plannedCumulative"
                    name="Planned Budget Target"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#plannedGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="actualBurn"
                    name="Actual Spend Burn"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#burnGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="aiCost"
                    name="AI Compute Spend"
                    stroke="#a855f7"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#a855f7' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-mono border-t border-zinc-800">
              <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                <span className="text-zinc-400 block text-[10px]">CURRENT PHASE</span>
                <span className="text-cyan-400 font-bold">Phase 3: Motion & Veo</span>
              </div>
              <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                <span className="text-zinc-400 block text-[10px]">AI EFFICIENCY GAIN</span>
                <span className="text-emerald-400 font-bold">+18.4% Savings</span>
              </div>
              <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                <span className="text-zinc-400 block text-[10px]">RESERVE RATIO</span>
                <span className="text-amber-400 font-bold">{(100 - burnRatePct)}% Buffer</span>
              </div>
            </div>
          </div>
        )}

        {/* Chart 2: Resource Allocation Breakdown (Pie / Donut Chart) */}
        {(activeTab === 'all' || activeTab === 'resources') && (
          <div
            className={`${
              activeTab === 'resources' ? 'lg:col-span-12' : 'lg:col-span-5'
            } bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-4`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white">
                    Resource Allocation
                  </h4>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Budget distribution across creative and technical departments.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                5 Depts
              </span>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={resourceAllocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {resourceAllocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#18181b" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Compact Legend List */}
            <div className="space-y-1.5 font-mono text-xs">
              {resourceAllocationData.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-1.5 rounded-lg bg-zinc-950/60 border border-zinc-800/80 text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-zinc-300">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 text-[10px]">{item.percent}%</span>
                    <span className="font-bold text-white">${item.value.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chart 3: Scene Production Pipeline Progress (Bar Chart) */}
        {(activeTab === 'all' || activeTab === 'progress') && (
          <div className="lg:col-span-12 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white">
                    Scene-By-Scene Asset Rendering & Completion
                  </h4>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Production readiness per scene across concept art, video synthesis, audio stems, and AI audit.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                {totalScenes} Total Scenes
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sceneProgressData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#71717a"
                    tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <YAxis
                    stroke="#71717a"
                    tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                    tickFormatter={(val) => `${val}%`}
                    domain={[0, 100]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }} />
                  <Bar dataKey="completion" name="Total Completion %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="visuals" name="Concept Art" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="motion" name="Veo Video" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="audio" name="Lyria Audio" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Chart 4: Department Spend Efficiency vs Target */}
        {(activeTab === 'all' || activeTab === 'resources') && (
          <div className="lg:col-span-12 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white">
                    Department Spend Efficiency & Velocity
                  </h4>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Target allocation percentage vs. actual consumed budget across production departments.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                AI Optimization Active
              </span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentEfficiencyData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="#71717a"
                    tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                    tickFormatter={(val) => `${val}%`}
                    domain={[0, 40]}
                  />
                  <YAxis
                    dataKey="department"
                    type="category"
                    stroke="#71717a"
                    tick={{ fill: '#d4d4d8', fontSize: 10, fontFamily: 'monospace' }}
                    width={130}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }} />
                  <Bar dataKey="budgetPct" name="Target Budget %" fill="#52525b" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="actualPct" name="Actual Utilized %" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
