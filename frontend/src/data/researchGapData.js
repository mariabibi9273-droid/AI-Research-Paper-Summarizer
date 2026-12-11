export const papers = [
  'Deep Learning for Healthcare',
  'AI in Education',
  'Federated Learning for Privacy',
  'NLP for Legal Documents',
  'Computer Vision in Agriculture',
]

const defaultResult = {
  gaps: [
    { title: 'Identified Gap 1', description: 'Limited Dataset Diversity', level: 78, label: '78% severity', tone: 'orange' },
    { title: 'Identified Gap 2', description: 'Lack of Real-World Validation', level: 70, label: 'High', tone: 'blue' },
    { title: 'Identified Gap 3', description: 'No Explainability Framework', level: 75, label: 'Critical', tone: 'violet' },
  ],
  directions: [
    'Investigate diverse, multi-demographic datasets to improve generalizability across populations.',
    'Conduct longitudinal studies to validate AI models in real-world healthcare and education settings.',
    'Develop interpretable/explainable AI frameworks tailored to non-technical stakeholders.',
    'Explore cross-domain transfer learning between healthcare and education data for robustness.',
  ],
  score: 82,
}

export const initialPair = { paper1: papers[0], paper2: papers[1] }

export function analyzeGap(paper1, paper2) {
  if (paper1 === initialPair.paper1 && paper2 === initialPair.paper2) return defaultResult

  const seed = [...(paper1 + paper2)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const pick = (offset, min, max) => min + ((seed * (offset + 7)) % (max - min + 1))
  const a = paper1.split(' ').slice(-1)[0]
  const b = paper2.split(' ').slice(-1)[0]
  const severity = pick(1, 60, 92)

  return {
    gaps: [
      { title: 'Identified Gap 1', description: 'Limited Dataset Diversity', level: severity, label: `${severity}% severity`, tone: 'orange' },
      { title: 'Identified Gap 2', description: 'Lack of Real-World Validation', level: pick(2, 55, 85), label: 'High', tone: 'blue' },
      { title: 'Identified Gap 3', description: 'No Explainability Framework', level: pick(3, 65, 90), label: 'Critical', tone: 'violet' },
    ],
    directions: [
      `Build larger, more diverse benchmark datasets shared between ${a} and ${b} research.`,
      `Run long-term field studies to validate ${paper1.toLowerCase()} methods in real settings.`,
      'Design explainable models that non-technical stakeholders can audit and trust.',
      `Test cross-domain transfer learning between ${a} and ${b} data for robustness.`,
    ],
    score: pick(4, 65, 94),
  }
}
