export type ContentKind = 'project' | 'skill' | 'experience' | 'achievement' | 'certification';
export type Theme = 'dark' | 'light';

export interface SiteProfile {
  id?: string;
  owner_id?: string;
  name: string;
  headline: string;
  intro: string;
  about: string;
  email: string;
  location: string;
  degree: string;
  college: string;
  graduation: string;
  avatar_url: string;
  resume_url: string;
  github_url: string;
  linkedin_url: string;
}

export interface PortfolioItem {
  id: string;
  owner_id?: string;
  kind: ContentKind;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
  link_url: string;
  secondary_link_url: string;
  tags: string[];
  start_date: string;
  end_date: string;
  featured: boolean;
  sort_order: number;
  published: boolean;
}
