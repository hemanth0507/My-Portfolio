import type { PortfolioItem, SiteProfile } from '../types';

// This file is the source-code editing path. Change these values and commit them to Git.
export const seedProfile: SiteProfile = {
  name: 'Dhana Jeya Hemanth B.',
  headline: 'AI/ML Developer · Data Analytics Enthusiast',
  intro: 'I build practical AI and software solutions that turn real-world problems into useful products.',
  about: 'I am a Computer Science and Engineering student at Kamaraj College of Engineering and Technology, expected to graduate in 2027. I enjoy building end-to-end applications, experimenting with machine learning, and turning ideas into working products. My current focus is AI/ML engineering, with complementary interests in data analytics and full-stack development.',
  email: '',
  location: 'Tamil Nadu, India',
  degree: 'B.E. Computer Science and Engineering',
  college: 'Kamaraj College of Engineering and Technology',
  graduation: 'April 2027 (Expected)',
  avatar_url: '',
  resume_url: '',
  github_url: 'https://github.com/hemanth0507',
  linkedin_url: 'https://linkedin.com/in/jeyahemanthb',
};

const item = (value: Omit<PortfolioItem, 'id' | 'published'> & { id: string }): PortfolioItem => ({
  ...value,
  published: true,
});

export const seedItems: PortfolioItem[] = [
  item({
    id: 'project-signify', kind: 'project', title: 'SIGNify',
    subtitle: 'AI-powered Indian Sign Language learning platform',
    description: 'A learning platform designed to make educational video content more accessible to deaf and hard-of-hearing learners. The product explores text-to-sign and video-to-sign workflows, lecture processing, and an AI chatbot, using a React frontend with a FastAPI backend.',
    image_url: '', link_url: 'https://github.com/hemanth0507', secondary_link_url: '',
    tags: ['React', 'FastAPI', 'OpenCV', 'Whisper', 'MoviePy'], start_date: '', end_date: '', featured: true, sort_order: 1,
  }),
  item({
    id: 'project-hazeguard', kind: 'project', title: 'HazeGuard',
    subtitle: 'Transformer-based satellite image dehazing research',
    description: 'A final-year research project focused on improving the clarity of hazy satellite imagery. The work explores a frequency-aware transformer approach and image-quality evaluation using metrics such as PSNR and SSIM.',
    image_url: '', link_url: 'https://github.com/hemanth0507', secondary_link_url: '',
    tags: ['Computer Vision', 'Transformers', 'Python', 'PSNR', 'SSIM'], start_date: '', end_date: '', featured: true, sort_order: 2,
  }),
  item({
    id: 'project-pneusight', kind: 'project', title: 'PneuSight AI',
    subtitle: 'Pneumonia detection from chest X-rays',
    description: 'A computer-vision application that classifies chest X-ray images into Normal and Pneumonia categories. The project explores model confidence, Grad-CAM explainability, and report generation as supporting features.',
    image_url: '', link_url: 'https://github.com/hemanth0507', secondary_link_url: '',
    tags: ['Python', 'TensorFlow', 'CNN', 'Grad-CAM', 'Computer Vision'], start_date: '', end_date: '', featured: true, sort_order: 3,
  }),
  ...[
    ['Python', 'Programming'], ['SQL', 'Data'], ['Machine Learning', 'AI / ML'], ['Deep Learning', 'AI / ML'],
    ['Power BI', 'Analytics'], ['React', 'Development'], ['FastAPI', 'Development'], ['OpenCV', 'Computer Vision'],
  ].map(([title, subtitle], index) => item({
    id: `skill-${index + 1}`, kind: 'skill', title, subtitle, description: '', image_url: '', link_url: '', secondary_link_url: '',
    tags: [], start_date: '', end_date: '', featured: false, sort_order: index + 1,
  })),
  item({
    id: 'experience-panith', kind: 'experience', title: 'Machine Learning Intern',
    subtitle: 'Panith Innovations · Bengaluru',
    description: 'Worked with supervised, unsupervised, and reinforcement learning concepts, including model development and deployment-oriented workflows for practical use cases.',
    image_url: '', link_url: '', secondary_link_url: '', tags: ['Machine Learning', 'Model Development', 'Deployment'],
    start_date: '', end_date: '', featured: false, sort_order: 1,
  }),
  item({
    id: 'achievement-tensora', kind: 'achievement', title: '1st Prize Winner – Tensora 2K25',
    subtitle: 'National Hackathon · KLN College of Engineering and Technology',
    description: 'Won first prize at the Tensora 2K25 National Hackathon.',
    image_url: '', link_url: '', secondary_link_url: '', tags: ['Hackathon', 'Teamwork', 'Innovation'],
    start_date: '2025', end_date: '', featured: false, sort_order: 1,
  }),
  item({
    id: 'cert-pl300', kind: 'certification', title: 'Microsoft Power BI Data Analyst Associate',
    subtitle: 'Microsoft · PL-300',
    description: 'Microsoft role-based certification covering Power BI data preparation, modelling, visualisation, analysis, and deployment.',
    image_url: '', link_url: '', secondary_link_url: '', tags: ['Power BI', 'Data Analytics', 'PL-300'],
    start_date: '', end_date: '', featured: false, sort_order: 1,
  }),
  item({
    id: 'cert-python', kind: 'certification', title: 'Python Certification',
    subtitle: 'Udemy',
    description: 'Python programming course completion certificate.',
    image_url: '', link_url: '', secondary_link_url: '', tags: ['Python'],
    start_date: '', end_date: '', featured: false, sort_order: 2,
  }),
];
