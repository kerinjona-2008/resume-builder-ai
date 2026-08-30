import { Job, Course, Notification } from '../types';

export const SAMPLE_JOBS: Job[] = [
  {
    id: 'job-1',
    recruiter_id: 'recruiter-1',
    title: 'AI/ML Engineer',
    company: 'TechNova',
    location: 'Bengaluru',
    salary: '₹12–18 LPA',
    experience_level: 'Mid-Senior',
    employment_type: 'hybrid',
    description: 'We are seeking an AI/ML Engineer to design, build, and deploy production-grade machine learning models. You will work closely with data science and engineering teams to integrate intelligent intelligence features into our core SaaS platforms.',
    requirements: [
      '3+ years of experience building and deploying machine learning models.',
      'Proficiency in Python, SQL, and PyTorch/TensorFlow.',
      'Hands-on experience with NLP and large language models (LLMs).',
      'Knowledge of cloud services like AWS or Google Cloud Platform.'
    ],
    responsibilities: [
      'Design, train, and evaluate machine learning models.',
      'Build end-to-end data pipelines for model inference and training.',
      'Collaborate with developers to integrate models via API endpoints.',
      'Optimize models for low-latency production execution.'
    ],
    benefits: [
      'Competitive salary and quarterly performance bonuses.',
      'Comprehensive family health insurance.',
      'Generous learning budget and conference sponsorship.',
      'Flexible hybrid working arrangements (2 days in-office).'
    ],
    skills: ['Python', 'Machine Learning', 'SQL', 'NLP', 'PyTorch', 'AWS', 'TensorFlow', 'Git'],
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'job-2',
    recruiter_id: 'recruiter-1',
    title: 'Frontend Developer (React)',
    company: 'CloudCore',
    location: 'Chennai',
    salary: '₹8–14 LPA',
    experience_level: 'Mid Level',
    employment_type: 'on-site',
    description: 'CloudCore is looking for a passionate Frontend Developer to build clean, fast, and responsive user interfaces. You will collaborate with designers and backend teams to implement modern web applications using React, TypeScript, and Tailwind CSS.',
    requirements: [
      '2+ years of professional React development experience.',
      'Strong command of TypeScript, HTML5, and Tailwind CSS.',
      'Familiarity with state management (Redux, Zustand, or Context API).',
      'Experience with bundlers like Vite or Webpack.'
    ],
    responsibilities: [
      'Develop pixel-perfect web layouts from Figma specifications.',
      'Ensure high performance and accessibility (WCAG) across pages.',
      'Write clean, modular React components and helper utility hooks.',
      'Participate in code reviews and advocate for frontend best practices.'
    ],
    benefits: [
      'Competitive base pay with equity options.',
      'On-site gourmet meals and snacks.',
      'Wellness stipend and gym memberships.',
      'Annual company retreats and team building.'
    ],
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'REST APIs', 'Git', 'Redux', 'Zustand'],
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'job-3',
    recruiter_id: 'recruiter-2',
    title: 'Full Stack Developer',
    company: 'InnovateLabs',
    location: 'Remote',
    salary: '₹10–16 LPA',
    experience_level: 'Senior Level',
    employment_type: 'remote',
    description: 'InnovateLabs is a remote-first software studio. We are hiring a Senior Full Stack Engineer to drive feature development across our web products, working with Node.js/PostgreSQL on the backend and React on the frontend.',
    requirements: [
      '5+ years of software engineering experience.',
      'Expertise in Node.js (Express/NestJS) and relational databases (PostgreSQL/MySQL).',
      'Proficiency in React and TypeScript.',
      'Experience deploying systems with Docker and AWS/GCP.'
    ],
    responsibilities: [
      'Architect, develop, and maintain secure scalable API endpoints.',
      'Refactor frontend structures for optimized web speed and state synchronization.',
      'Write comprehensive unit and integration tests (Jest/Supertest).',
      'Mentor junior developers and participate in design planning.'
    ],
    benefits: [
      '100% remote working environment.',
      'Home office setups stipend (₹50,000 allowance).',
      'Flexible hours and unlimited paid time off.',
      'Annual team gatherings in resort locations.'
    ],
    skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript', 'Docker', 'AWS', 'Jest', 'REST APIs', 'Git'],
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'job-4',
    recruiter_id: 'recruiter-2',
    title: 'Data Analyst',
    company: 'DataSphere',
    location: 'Hyderabad',
    salary: '₹7–12 LPA',
    experience_level: 'Entry-Mid',
    employment_type: 'hybrid',
    description: 'We are seeking a detail-oriented Data Analyst to join our business intelligence department. You will analyze large customer datasets, build dashboard reports, and present actionable analytics insights to key stakeholders.',
    requirements: [
      '1-3 years of data analysis or business intelligence experience.',
      'Strong proficiency in SQL queries and Excel formulas.',
      'Experience with Python data libraries (Pandas, NumPy) or R.',
      'Hands-on dashboarding experience in Tableau, PowerBI, or Looker.'
    ],
    responsibilities: [
      'Formulate SQL queries to extract, clean, and consolidate database records.',
      'Design interactive dashboards to monitor key business performance metrics.',
      'Analyze trends, user behavior, and present diagnostic summaries.',
      'Collaborate with product teams to define dashboard telemetry trackers.'
    ],
    benefits: [
      'Competitive salary packages.',
      'Hybrid work model (3 days remote, 2 days office).',
      'Health insurance coverage.',
      'Subsidized training certifications (AWS, Tableau).'
    ],
    skills: ['SQL', 'Python', 'Pandas', 'Tableau', 'PowerBI', 'Excel', 'Git', 'Data Visualization'],
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const SAMPLE_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Docker & Kubernetes: The Complete Guide',
    provider: 'CloudAcademy',
    duration: '22 hours',
    difficulty: 'Intermediate',
    skills: ['Docker', 'Kubernetes', 'CI/CD'],
    recommendation_reason: 'Highly demanded by InnovateLabs for their Full Stack role.',
    progress: 0
  },
  {
    id: 'course-2',
    title: 'AWS Certified Solutions Architect Associate',
    provider: 'TechSkills',
    duration: '35 hours',
    difficulty: 'Advanced',
    skills: ['AWS', 'Cloud Deployment'],
    recommendation_reason: 'Helps fill your AWS gap for AI/ML and Full Stack job matches.',
    progress: 15
  },
  {
    id: 'course-3',
    title: 'Advanced React Patterns & State Management',
    provider: 'FrontendMasters',
    duration: '14 hours',
    difficulty: 'Advanced',
    skills: ['React', 'Zustand', 'TypeScript'],
    recommendation_reason: 'Boosts your skills score for Frontend Developer at CloudCore.',
    progress: 45
  },
  {
    id: 'course-4',
    title: 'System Design for Technical Interviews',
    provider: 'InterviewPrep',
    duration: '18 hours',
    difficulty: 'Advanced',
    skills: ['System Design', 'Software Architecture'],
    recommendation_reason: 'Prepares you for the system design segment of the AI mock interview.',
    progress: 0
  }
];

export const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    user_id: 'user-1',
    title: 'Resume analysis ready',
    message: 'Your CV analysis is complete. You achieved an ATS Score of 89%!',
    read: false,
    created_at: new Date().toISOString()
  },
  {
    id: 'notif-2',
    user_id: 'user-1',
    title: 'New 94% job match found',
    message: 'InnovateLabs posted a Full Stack Developer role that matches 91% of your resume.',
    read: false,
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'notif-3',
    user_id: 'user-1',
    title: 'ATS score increased',
    message: 'Nice! Your profile ATS score increased to 91% after updating your skill tags.',
    read: true,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  }
];
