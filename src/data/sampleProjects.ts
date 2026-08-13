import { ProductionProject } from '../types';

export const sampleProjects: ProductionProject[] = [
  {
    id: 'proj-cyber-odyssey',
    title: 'Neon Odyssey: 2099',
    genre: 'Sci-Fi Action / Tech Thriller',
    logline: 'An autonomous AI director orchestrates rogue cyber-agents across Neo-Tokyo to stop a rogue data heist before greenlight.',
    targetAudience: 'Global Sci-Fi & Cyberpunk Fans (Ages 18-35)',
    estimatedBudget: '$45,000,000',
    partnerTrack: 'grafana',
    status: 'in_production',
    directorNotes: 'Visuals must emphasize high-contrast neon lighting with dark matte cinematic textures. Focus on multi-agent execution traces.',
    scenes: [
      {
        id: 'sc-101',
        sceneNumber: 1,
        location: 'Neo-Tokyo Skylink Station - Server Deck 4',
        timeOfDay: 'Midnight - Rainstorm',
        description: 'Commander Kael stands atop the glass skybridge as autonomous drone swarms deliver real-time telemetry packets.',
        dialogue: [
          { character: 'Commander Kael', line: 'Initiate Gemini multi-agent swarm. We have 30 seconds before Grafana detects the latency spike.', voice: 'Fenrir' },
          { character: 'AI Operator VEX', line: 'Partner MCP connected. WatsonX compliance verified. We are live on Cloud Run.', voice: 'Zephyr' }
        ],
        visualPrompt: 'Cinematic widescreen shot of Neo-Tokyo futuristic skyscraper glass bridge under heavy neon rain, blue cyan and gold lights, volumetric fog, ultra-realistic sci-fi film still.',
        aspectRatio: '16:9',
        resolution: '2K',
        status: 'rendered'
      },
      {
        id: 'sc-102',
        sceneNumber: 2,
        location: 'Underground Data Vault',
        timeOfDay: '03:00 AM',
        description: 'Hacker Lyra breaches the encrypted quantum terminal while ClickHouse streams real-time viewer engagement telemetry.',
        dialogue: [
          { character: 'Hacker Lyra', line: 'The data pipeline is live! ClickHouse is logging 120,000 rows per second.', voice: 'Kore' }
        ],
        visualPrompt: 'Close up of a female cyberpunk hacker with glowing optical implants typing on a floating holographic terminal in a dark vault.',
        aspectRatio: '16:9',
        resolution: '1K',
        status: 'draft'
      }
    ],
    ibmAudit: {
      score: 96,
      iamCompliant: true,
      dataPrivacyVerified: true,
      redactedPiiCount: 14,
      governanceLogs: [
        '[WatsonX Governance] Verified Cloud IAM roles for Gemini Enterprise agents.',
        '[Data Privacy] Redacted 14 internal API keys and actor email tokens.',
        '[Compliance] Passed ISO-27001 Agent Execution Audit.'
      ]
    },
    grafanaTelemetry: {
      averageLatencyMs: 142,
      p99LatencyMs: 310,
      activeAgentNodes: 8,
      tokensPerSecond: 2850,
      errorRate: 0.02,
      flameGraphNodes: [
        { name: 'Gemini 3.6 Script Engine', durationMs: 45, status: 'ok' },
        { name: 'Grafana Telemetry Collector', durationMs: 12, status: 'ok' },
        { name: 'Veo Video Renderer', durationMs: 180, status: 'warn' },
        { name: 'IBM WatsonX IAM Checker', durationMs: 25, status: 'ok' }
      ]
    },
    parallelIntel: {
      trendScore: 92,
      audienceSentiment: 'Highly Positive (94% excitement for agentic sci-fi)',
      competitorFilms: [
        { title: 'Blade Runner 2049', gross: '$259M', similarity: 0.82 },
        { title: 'The Creator', gross: '$104M', similarity: 0.88 }
      ],
      marketKeywords: ['Agentic AI', 'Cyberpunk', 'Gemini Enterprise', 'Autonomous Studio'],
      recommendedScriptTweaks: [
        'Increase action pacing in Scene 2 by 15%.',
        'Add a high-stakes dialogue beat highlighting WatsonX agent safety.'
      ]
    },
    clickhouseMetrics: {
      projectedRevenue: 68500000,
      viewerRetentionRate: 88.4,
      streamingPps: 12400,
      telemetryRowsProcessed: 4890000,
      hourlyEngagement: [
        { hour: '00:00', viewers: 12000, dropoff: 2.1 },
        { hour: '04:00', viewers: 24000, dropoff: 1.8 },
        { hour: '08:00', viewers: 68000, dropoff: 1.2 },
        { hour: '12:00', viewers: 95000, dropoff: 0.9 }
      ]
    },
    replitSandbox: {
      scriptName: 'post_render_vfx_pipeline.py',
      language: 'python',
      executionTimeMs: 840,
      exitCode: 0,
      outputLog: [
        '[Replit Sandbox] Spinning up container isolated environment...',
        '[Replit Sandbox] Compiled 3D depth maps for Scene 1.',
        '[Replit Sandbox] Exported final video asset to Cloud Storage.'
      ]
    }
  },
  {
    id: 'proj-chrono-break',
    title: 'Chrono Break: The AI Heist',
    genre: 'Heist / Sci-Fi Mystery',
    logline: 'An elite squad of autonomous Gemini agents time-heist historical cinema reels to save the future of independent film studios.',
    targetAudience: 'Tech enthusiasts, cinema purists, thriller lovers',
    estimatedBudget: '$28,000,000',
    partnerTrack: 'ibm',
    status: 'governance_audit',
    directorNotes: 'Warm vintage golden tones mixed with sharp modern blue interface overlays. Heavy focus on IBM WatsonX security compliance.',
    scenes: [
      {
        id: 'sc-201',
        sceneNumber: 1,
        location: 'Paris Film Archives - 1927',
        timeOfDay: 'Dusk',
        description: 'Agent Maya infiltrates the vault under the cover of vintage monochrome projections.',
        dialogue: [
          { character: 'Agent Maya', line: 'IBM WatsonX has cleared the temporal perimeter. No compliance violations detected.', voice: 'Puck' }
        ],
        visualPrompt: '1920s Paris cinematic archive vault with projector beam light rays illuminating dust particles and old film canisters, vintage warm amber lighting.',
        aspectRatio: '16:9',
        resolution: '1K',
        status: 'rendered'
      }
    ],
    ibmAudit: {
      score: 99,
      iamCompliant: true,
      dataPrivacyVerified: true,
      redactedPiiCount: 8,
      governanceLogs: [
        '[IBM WatsonX] Zero policy violations across 12 agent sub-routines.',
        '[Security Audit] Immutable ledger verification complete.'
      ]
    },
    grafanaTelemetry: {
      averageLatencyMs: 110,
      p99LatencyMs: 220,
      activeAgentNodes: 6,
      tokensPerSecond: 3100,
      errorRate: 0.005,
      flameGraphNodes: [
        { name: 'Gemini Pro Script Generator', durationMs: 38, status: 'ok' },
        { name: 'IBM WatsonX Governance Guard', durationMs: 18, status: 'ok' }
      ]
    },
    parallelIntel: {
      trendScore: 88,
      audienceSentiment: 'Very High (89%)',
      competitorFilms: [
        { title: 'Inception', gross: '$836M', similarity: 0.79 },
        { title: 'Tenet', gross: '$365M', similarity: 0.81 }
      ],
      marketKeywords: ['Time Travel', 'Heist', 'AI Studio', 'WatsonX'],
      recommendedScriptTweaks: ['Highlight the partner MCP integration in the main trailer.']
    },
    clickhouseMetrics: {
      projectedRevenue: 42000000,
      viewerRetentionRate: 91.2,
      streamingPps: 8900,
      telemetryRowsProcessed: 2100000,
      hourlyEngagement: [
        { hour: '00:00', viewers: 8000, dropoff: 1.5 },
        { hour: '06:00', viewers: 18000, dropoff: 1.1 }
      ]
    },
    replitSandbox: {
      scriptName: 'audio_post_mixer.js',
      language: 'node',
      executionTimeMs: 420,
      exitCode: 0,
      outputLog: [
        '[Replit Sandbox] Loaded 24kHz Lyria audio track.',
        '[Replit Sandbox] Applied noise-reduction and spatial reverb.'
      ]
    }
  }
];
