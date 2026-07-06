export interface ResearchArea {
  id: string
  index: string
  title: string
  description: string
}

export const researchAreas: ResearchArea[] = [
  {
    id: 'healthcare',
    index: '01',
    title: 'AI for Healthcare',
    description:
      'Exploring how intelligent systems can make medical information safer, clearer, and more accessible — from medication explanations to decision support.',
  },
  {
    id: 'energy',
    index: '02',
    title: 'AI for Energy Systems',
    description:
      'Applying machine learning to energy infrastructure, consumption patterns, and the optimization problems behind a sustainable grid.',
  },
  {
    id: 'climate',
    index: '03',
    title: 'Climate Data & Sustainability',
    description:
      'Working with climate-related datasets to surface insight that supports evidence-based environmental decisions.',
  },
  {
    id: 'ml-applications',
    index: '04',
    title: 'Applied Machine Learning',
    description:
      'Studying how modern ML techniques transfer into real products and real constraints — beyond the benchmark, into the world.',
  },
  {
    id: 'writing',
    index: '05',
    title: 'Research Writing & Academic Development',
    description:
      'Building the discipline of academic communication: literature review, methodology, and writing that holds up to scrutiny.',
  },
]
