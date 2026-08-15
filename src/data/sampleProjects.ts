import { ProductionProject } from '../types';

export const sampleProjects: ProductionProject[] = [
  {
    id: 'proj-cyber-odyssey',
    title: 'Neon Odyssey: 2099',
    genre: 'Sci-Fi Action / Tech Thriller',
    logline: 'An autonomous AI director orchestrates rogue cyber-agents across Neo-Tokyo to stop a rogue data heist before greenlight.',
    targetAudience: 'Global Sci-Fi & Cyberpunk Fans (Ages 18-35)',
    estimatedBudget: '$45,000,000',
    partnerTrack: 'ibm',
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
          { character: 'Commander Kael', line: 'Initiate Gemini multi-agent swarm. We have 30 seconds before security detects the payload.', voice: 'Fenrir' },
          { character: 'AI Operator VEX', line: 'IBM Watsonx AI connected. WatsonX compliance verified. We are live on Cloud Run.', voice: 'Zephyr' }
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
        description: 'Hacker Lyra breaches the encrypted quantum terminal while IBM Watsonx AI runs real-time sentiment analysis.',
        dialogue: [
          { character: 'Hacker Lyra', line: 'The data pipeline is live! IBM Watsonx is analyzing emotion and tone in real-time.', voice: 'Kore' }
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
    }
  }
];
