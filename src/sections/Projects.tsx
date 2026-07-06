import Section from '../components/Section'
import SectionHeading from '../components/SectionHeading'
import ProjectCard from '../components/ProjectCard'
import { projects } from '../data/projectsData'

export default function Projects() {
  return (
    <Section id="projects" className="bg-grid">
      <SectionHeading
        eyebrow="Projects"
        title="Selected work & concepts"
        description="Systems, research, and experiences — each one a step toward technology that thinks clearly and feels cinematic."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} order={i} />
        ))}
      </div>
    </Section>
  )
}
