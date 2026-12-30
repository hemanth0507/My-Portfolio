import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, Award, BriefcaseBusiness, Code2, Download, ExternalLink, Github, Linkedin, Mail, MapPin, Sparkles } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { SectionHeading } from '../components/SectionHeading';
import { loadPublicContent } from '../lib/content';
import { seedItems, seedProfile } from '../data/seed';
import type { PortfolioItem, SiteProfile, Theme } from '../types';

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}

function ProjectCard({ project }: { project: PortfolioItem }) {
  return (
    <article className="project-card">
      {project.image_url && <div className="project-image"><img src={project.image_url} alt={`${project.title} project preview`} loading="lazy" /></div>}
      <div className="project-topline"><span className="project-index">PROJECT / {String(project.sort_order).padStart(2, '0')}</span><span className="project-dot" /></div>
      <h3>{project.title}</h3>
      <p className="project-subtitle">{project.subtitle}</p>
      <p className="project-description">{project.description}</p>
      <div className="tag-list">{project.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
      <div className="project-links">
        {project.link_url && <a href={project.link_url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>}
        {project.secondary_link_url && <a href={project.secondary_link_url} target="_blank" rel="noreferrer">Live demo <ExternalLink size={14} /></a>}
      </div>
    </article>
  );
}

export function PublicPortfolio({ theme, onToggleTheme, onOpenAdmin }: Props) {
  const [profile, setProfile] = useState<SiteProfile>(seedProfile);
  const [items, setItems] = useState<PortfolioItem[]>(seedItems);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadPublicContent().then((content) => {
      if (!active) return;
      setProfile(content.profile);
      setItems(content.items);
      setLoading(false);
    }).catch((error) => {
      console.error(error);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const byKind = useMemo(() => ({
    projects: items.filter((item) => item.kind === 'project').sort((a, b) => a.sort_order - b.sort_order),
    skills: items.filter((item) => item.kind === 'skill').sort((a, b) => a.sort_order - b.sort_order),
    experience: items.filter((item) => item.kind === 'experience').sort((a, b) => a.sort_order - b.sort_order),
    achievements: items.filter((item) => item.kind === 'achievement').sort((a, b) => a.sort_order - b.sort_order),
    certifications: items.filter((item) => item.kind === 'certification').sort((a, b) => a.sort_order - b.sort_order),
  }), [items]);

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Go to top"><span className="wordmark-mark">H.</span><span>HEMANTH<span className="wordmark-muted"> / PORTFOLIO</span></span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#about">About</a><a href="#projects">Projects</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
        </nav>
        <div className="header-actions"><ThemeToggle theme={theme} onToggle={onToggleTheme} /><button className="admin-link" onClick={onOpenAdmin} type="button">Admin <ArrowUpRight size={14} /></button></div>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="availability"><span className="availability-dot" /> OPEN TO INTERNSHIPS & ENTRY-LEVEL OPPORTUNITIES</div>
            <p className="hero-kicker">HELLO, I'M</p>
            <h1>{profile.name.split(' ').slice(0, -1).join(' ')}<br /><span>{profile.name.split(' ').slice(-1)}</span></h1>
            <h2>{profile.headline}</h2>
            <p className="hero-intro">{profile.intro}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">Explore my work <ArrowDown size={16} /></a>
              {profile.resume_url && <a className="button button-secondary" href={profile.resume_url} target="_blank" rel="noreferrer"><Download size={16} /> Download resume</a>}
            </div>
            <div className="hero-meta"><span><MapPin size={15} /> {profile.location}</span>{profile.email && <a href={`mailto:${profile.email}`}><Mail size={15} /> {profile.email}</a>}</div>
          </div>
          <div className="hero-visual" aria-label="Abstract portfolio illustration">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="visual-card visual-card-main"><div className="visual-card-label"><Sparkles size={15} /> BUILD / LEARN / SHIP</div><div className="visual-monogram">{profile.avatar_url ? <img src={profile.avatar_url} alt={profile.name} /> : <>H<span>.</span></>}</div><div className="visual-card-bottom"><span>AI · ML · SOFTWARE</span><span>2027 ↗</span></div></div>
            <div className="floating-chip chip-one"><Code2 size={15} /> Problem solver</div>
            <div className="floating-chip chip-two"><span className="chip-pulse" /> Always learning</div>
            <div className="visual-cross cross-one">+</div><div className="visual-cross cross-two">+</div>
          </div>
          <div className="scroll-note"><span /> SCROLL TO EXPLORE</div>
        </section>

        <section className="section-wrap section-block" id="about">
          <SectionHeading eyebrow="01 / ABOUT ME" title="Curiosity into capability." description="A little about the person behind the projects." />
          <div className="about-grid">
            <div className="about-copy"><p>{profile.about}</p><div className="social-row">
              {profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer"><Github size={17} /> GitHub <ArrowUpRight size={14} /></a>}
              {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer"><Linkedin size={17} /> LinkedIn <ArrowUpRight size={14} /></a>}
            </div></div>
            <div className="about-facts"><div className="fact-card"><span className="fact-label">EDUCATION</span><strong>{profile.degree}</strong><span>{profile.college}</span></div><div className="fact-card"><span className="fact-label">GRADUATION</span><strong>{profile.graduation}</strong><span>Expected graduation</span></div><div className="fact-card"><span className="fact-label">FOCUS AREAS</span><strong>AI/ML · Analytics · Full-stack</strong><span>Building useful, end-to-end solutions</span></div></div>
          </div>
        </section>

        <section className="section-wrap section-block" id="skills">
          <SectionHeading eyebrow="02 / TOOLKIT" title="Tools I work with." description="Technologies and concepts I am learning and applying." />
          <div className="skills-grid">{byKind.skills.map((skill) => <div className="skill-pill" key={skill.id}><span className="skill-indicator" /><strong>{skill.title}</strong><span>{skill.subtitle}</span></div>)}</div>
        </section>

        <section className="section-wrap section-block" id="projects">
          <SectionHeading eyebrow="03 / SELECTED WORK" title="Projects with a purpose." description="A selection of projects where I explore ideas, solve problems, and build practical systems." />
          {byKind.projects.length ? <div className="projects-grid">{byKind.projects.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="empty-state">Projects will appear here once published from the admin dashboard.</div>}
        </section>

        <section className="section-wrap section-block" id="experience">
          <SectionHeading eyebrow="04 / EXPERIENCE" title="Learning by building." description="Where I have applied my skills beyond the classroom." />
          <div className="timeline">{byKind.experience.length ? byKind.experience.map((entry) => <article className="timeline-item" key={entry.id}><div className="timeline-marker"><BriefcaseBusiness size={17} /></div><div className="timeline-content"><div className="timeline-date">{[entry.start_date, entry.end_date].filter(Boolean).join(' — ') || 'INTERNSHIP'}</div><h3>{entry.title}</h3><p className="timeline-company">{entry.subtitle}</p><p>{entry.description}</p><div className="tag-list">{entry.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div></div></article>) : <div className="empty-state">Experience will appear here once added.</div>}</div>
        </section>

        <section className="section-wrap section-block" id="recognition">
          <SectionHeading eyebrow="05 / RECOGNITION" title="Milestones & learning." description="Achievements and certifications that mark my progress." />
          <div className="recognition-grid"><div className="recognition-column"><h3><Award size={17} /> Achievements</h3>{byKind.achievements.map((entry) => <article className="recognition-card" key={entry.id}><span>{entry.start_date || 'ACHIEVEMENT'}</span><strong>{entry.title}</strong><p>{entry.subtitle}</p><small>{entry.description}</small></article>)}</div><div className="recognition-column"><h3><Code2 size={17} /> Certifications</h3>{byKind.certifications.map((entry) => <article className="recognition-card" key={entry.id}><span>CERTIFICATION</span><strong>{entry.title}</strong><p>{entry.subtitle}</p><small>{entry.description}</small>{entry.link_url && <a href={entry.link_url} target="_blank" rel="noreferrer">View credential <ArrowUpRight size={13} /></a>}</article>)}</div></div>
        </section>

        <section className="section-wrap contact-section" id="contact">
          <div className="contact-panel"><div><span className="eyebrow">06 / LET'S CONNECT</span><h2>Have an idea or an opportunity?</h2><p>I'm interested in meaningful projects, internships, and opportunities to learn with a team.</p></div><div className="contact-actions">{profile.email ? <a className="button button-primary" href={`mailto:${profile.email}`}>Get in touch <ArrowUpRight size={16} /></a> : <span className="contact-email-note">Add your email in the admin dashboard to enable contact.</span>}{profile.linkedin_url && <a className="contact-social" href={profile.linkedin_url} target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn</a>}</div></div>
        </section>
      </main>

      <footer className="site-footer"><span>© {new Date().getFullYear()} {profile.name}. Built with intention.</span><span>{loading ? 'Loading portfolio…' : 'Designed & developed with React'}</span><button onClick={onOpenAdmin} type="button" className="footer-admin">Manage content</button></footer>
    </div>
  );
}
