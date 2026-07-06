export interface SkillCategory {
  id: string
  label: string
  icon: 'brain' | 'code' | 'film'
  blurb: string
  skills: string[]
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'ai',
    label: 'AI & Programming',
    icon: 'brain',
    blurb: 'Building and studying intelligent systems, from models to methodology.',
    skills: [
      'Python',
      'Machine Learning',
      'Deep Learning',
      'Data Analysis',
      'Research Writing',
      'Algorithms',
      'Problem Solving',
    ],
  },
  {
    id: 'web',
    label: 'Web Development',
    icon: 'code',
    blurb: 'Turning ideas into fast, interactive experiences on the web.',
    skills: [
      'HTML',
      'CSS',
      'JavaScript',
      'React',
      'Tailwind CSS',
      'APIs',
      'Three.js',
    ],
  },
  {
    id: 'creative',
    label: 'Creative Technology',
    icon: 'film',
    blurb: 'Years of visual storytelling that sharpen everything I build.',
    skills: [
      'Adobe Premiere Pro',
      'After Effects',
      'Photoshop',
      'Filmmaking',
      'Motion Graphics',
      'Storytelling',
      'Cinematic Editing',
    ],
  },
]
